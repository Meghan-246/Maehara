import os
import sqlite3
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for, flash
from apscheduler.schedulers.background import BackgroundScheduler

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, 'templates'),
    static_folder=os.path.join(BASE_DIR, 'static')
)
app.secret_key = os.environ.get("SECRET_KEY", "maehara_clave_secreta_super_segura")
DB_NAME = os.path.join(BASE_DIR, "maehara.db")

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
EMAIL_EMISOR = os.environ.get("EMAIL_EMISOR", "")
EMAIL_PASSWORD = os.environ.get("EMAIL_PASSWORD", "")

def init_db():
    conn = sqlite3.connect(DB_NAME)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS compromisos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            correo TEXT NOT NULL,
            frecuencia TEXT NOT NULL,
            mensaje TEXT NOT NULL,
            fecha TEXT NOT NULL
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS sugerencias (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            mensaje TEXT NOT NULL,
            fecha TEXT NOT NULL
        )
    ''')
    c.execute("SELECT COUNT(*) FROM compromisos")
    if c.fetchone()[0] == 0:
        ejemplos = [
            ("Camila Mendoza", "camila@ejemplo.com", "Cada semana",
             "Prometo dejar el teléfono boca abajo cuando alguien me hable y escuchar sin interrumpir para dar consejos no pedidos.", "Hace 2 días"),
            ("Mateo Ramírez", "mateo@ejemplo.com", "Cada 15 días",
             "Voy a preguntar '¿quieres que solo te escuche o buscas una opinión?' antes de responder en momentos difíciles.", "Hace 5 días"),
            ("Sofía Navarro", "sofia@ejemplo.com", "Cada mes",
             "Me comprometo a validar las emociones de mi familia y amigos sin minimizar lo que sienten.", "Hace 1 semana")
        ]
        c.executemany("INSERT INTO compromisos (nombre, correo, frecuencia, mensaje, fecha) VALUES (?, ?, ?, ?, ?)", ejemplos)
    conn.commit()
    conn.close()

init_db()

def enviar_correo_real(destinatario, nombre, mensaje, frecuencia, es_recordatorio=False):
    if not EMAIL_EMISOR or not EMAIL_PASSWORD:
        print(f"[MODO SIMULACIÓN] Correo listo para {destinatario} ({nombre}) - Frecuencia: {frecuencia}")
        return False
    try:
        msg = MIMEMultipart()
        msg['From'] = f"Proyecto Maehara <{EMAIL_EMISOR}>"
        msg['To'] = destinatario
        msg['Subject'] = (
            "Recordatorio Maehara: Tu compromiso de escucha activa"
            if es_recordatorio else
            f"¡Gracias por unirte a Maehara, {nombre}! Tu compromiso está activo"
        )
        cuerpo = f"""
        Hola {nombre},

        Nuestro dilema: "Cuando escuchas de verdad, el respeto habla."

        Tu compromiso registrado en Maehara:
        "{mensaje}"

        Frecuencia de recordatorio elegida: {frecuencia}.
        Gracias por construir espacios más empáticos.

        — Equipo Maehara (Listen · Dream · Bloom)
        """
        msg.attach(MIMEText(cuerpo, 'plain', 'utf-8'))
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_EMISOR, EMAIL_PASSWORD)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print("Error enviando correo:", e)
        return False

def tarea_recordatorios_automaticos():
    conn = sqlite3.connect(DB_NAME)
    c = conn.cursor()
    c.execute("SELECT nombre, correo, mensaje, frecuencia FROM compromisos")
    usuarios = c.fetchall()
    conn.close()
    for nombre, correo, mensaje, frecuencia in usuarios:
        enviar_correo_real(correo, nombre, mensaje, frecuencia, es_recordatorio=True)

scheduler = BackgroundScheduler()
scheduler.add_job(func=tarea_recordatorios_automaticos, trigger="interval", days=7)
scheduler.start()

@app.route('/')
def bienvenida():
    return render_template('bienvenida.html')

@app.route('/inicio', methods=['GET', 'POST'])
def inicio():
    if request.method == 'POST':
        nombre = request.form.get('nombre_sug', '').strip()
        mensaje = request.form.get('mensaje_sug', '').strip()
        if nombre and mensaje:
            conn = sqlite3.connect(DB_NAME)
            c = conn.cursor()
            c.execute("INSERT INTO sugerencias (nombre, mensaje, fecha) VALUES (?, ?, ?)",
                      (nombre, mensaje, datetime.now().strftime("%d/%m/%Y")))
            conn.commit()
            conn.close()
            flash("¡Gracias! Tu sugerencia para mejorar Maehara fue enviada al equipo.", "success")
            return redirect(url_for('inicio'))
    return render_template('inicio.html', active='inicio')

@app.route('/recursos')
def recursos():
    return render_template('recursos.html', active='recursos')

@app.route('/situaciones')
def situaciones():
    return render_template('situaciones.html', active='situaciones')

@app.route('/compromiso', methods=['GET', 'POST'])
def compromiso():
    ultimo_registro = None
    if request.method == 'POST':
        nombre = request.form.get('nombre', '').strip()
        correo = request.form.get('correo', '').strip()
        frecuencia = request.form.get('frecuencia', 'Cada semana')
        mensaje = request.form.get('mensaje', '').strip()

        if nombre and correo and mensaje:
            conn = sqlite3.connect(DB_NAME)
            c = conn.cursor()
            c.execute("INSERT INTO compromisos (nombre, correo, frecuencia, mensaje, fecha) VALUES (?, ?, ?, ?, ?)",
                      (nombre, correo, frecuencia, mensaje, "Hoy"))
            conn.commit()
            conn.close()

            enviar_correo_real(correo, nombre, mensaje, frecuencia, es_recordatorio=False)
            ultimo_registro = {
                "nombre": nombre,
                "correo": correo,
                "frecuencia": frecuencia,
                "mensaje": mensaje
            }

    conn = sqlite3.connect(DB_NAME)
    c = conn.cursor()
    c.execute("SELECT nombre, correo, frecuencia, mensaje, fecha FROM compromisos ORDER BY id DESC")
    filas = c.fetchall()
    conn.close()

    lista_compromisos = [
        {"nombre": r[0], "correo": r[1], "frecuencia": r[2], "mensaje": r[3], "fecha": r[4]}
        for r in filas
    ]
    return render_template('compromiso.html', active='compromiso', compromisos=lista_compromisos, ultimo=ultimo_registro)

@app.route('/acuerdos')
def acuerdos():
    return render_template('acuerdos.html', active='acuerdos')

@app.route('/en')
def english():
    return render_template('english.html', active='en')

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
