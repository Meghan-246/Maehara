function filtrarRecursos(categoria, boton) {
    document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('btn-soldier'));
    boton.classList.add('btn-soldier');
    document.querySelectorAll('.recurso-item').forEach(item => {
        if (categoria === 'todos' || item.dataset.cat === categoria) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

let respirando = false;
function iniciarPausaConsciente() {
    const circulo = document.getElementById('circulo-respiracion');
    const texto = document.getElementById('texto-respiracion');
    const paso = document.getElementById('paso-respiracion');
    if (!circulo || respirando) return;

    respirando = true;
    circulo.className = 'breath-circle inhale';
    circulo.textContent = 'INHALA (4s)';
    if (paso) paso.textContent = 'Paso 1 de 3 · Respira hondo';
    if (texto) texto.textContent = 'Inhala profundo por la nariz durante 4 segundos... Suelta el impulso de responder rápido.';

    setTimeout(() => {
        circulo.className = 'breath-circle hold';
        circulo.textContent = 'SOSTÉN (4s)';
        if (paso) paso.textContent = 'Paso 2 de 3 · Presencia plena';
        if (texto) texto.textContent = 'Mantén el aire 4 segundos... Observa la emoción detrás de las palabras de la otra persona.';
    }, 4000);

    setTimeout(() => {
        circulo.className = 'breath-circle exhale';
        circulo.textContent = 'EXHALA (4s)';
        if (paso) paso.textContent = 'Paso 3 de 3 · Calma';
        if (texto) texto.textContent = 'Exhala despacio por la boca durante 4 segundos... Ahora sí, escucha con el corazón abierto.';
    }, 8000);

    setTimeout(() => {
        circulo.className = 'breath-circle';
        circulo.textContent = '¡Listo!';
        if (paso) paso.textContent = 'Pausa completada';
        if (texto) texto.textContent = 'Tu mente está en calma. Puedes volver a iniciar el ejercicio cuando lo necesites.';
        respirando = false;
    }, 12000);
}

const escenarios = [
    {
        categoria: "Amistad",
        titulo: "1. Tu mejor amigo reprobó un examen importante y está frustrado",
        pregunta: "¿Cómo le respondes cuando te dice: «Estudié toda la semana y siento que no sirvo para esto»?",
        opciones: [
            { texto: "«Ay, no exageres, a todos nos pasa, ya luego te recuperas».", puntos: 20, feedback: "Minimizar su emoción aunque sea con buena intención cierra el diálogo y lo hace sentir incomprendido." },
            { texto: "«Suena súper frustrante después de todo el esfuerzo que hiciste. ¿Quieres desahogarte o revisamos juntos qué pasó?»", puntos: 100, feedback: "¡Excelente! Validaste su esfuerzo y le diste el control de decidir cómo quiere ser apoyado." },
            { texto: "«Es que debiste estudiar con mis apuntes como te dije».", puntos: 0, feedback: "Culpar o decir 'te lo dije' genera distancia, vergüenza y bloquea la confianza." }
        ]
    },
    {
        categoria: "Trabajo en Equipo",
        titulo: "2. En un proyecto escolar, un compañero no entregó su parte",
        pregunta: "Faltan pocas horas para entregar y notas que está callado y muy tenso. ¿Qué le dices?",
        opciones: [
            { texto: "«Siempre haces lo mismo, nos vas a afectar a todos en la calificación».", puntos: 0, feedback: "El ataque directo pone al otro a la defensiva en lugar de ayudar a resolver el problema." },
            { texto: "«Noto que estás tenso y vamos justo de tiempo. ¿Pasó algo? Veamos cómo lo sacamos adelante juntos».", puntos: 100, feedback: "¡Gran liderazgo empático! Separas a la persona del problema y abres una solución real." },
            { texto: "Ignorarlo y hacer su parte tú solo sin decirle nada.", puntos: 30, feedback: "Evitar la conversación acumula resentimiento y rompe la comunicación del equipo." }
        ]
    },
    {
        categoria: "Pareja",
        titulo: "3. Tu pareja te dice que siente que casi no pasan tiempo de calidad juntos",
        pregunta: "Te lo comenta mientras tú estás revisando mensajes en tu celular. ¿Cuál es tu reacción?",
        opciones: [
            { texto: "Bloqueas el teléfono, lo pones boca abajo y dices: «Tienes razón, perdóname. Cuéntame cómo te has sentido».", puntos: 100, feedback: "¡Perfecto! El lenguaje corporal (soltar el celular y mirar a los ojos) demuestra respeto inmediato." },
            { texto: "«Estoy súper ocupado últimamente, deberías entenderlo».", puntos: 10, feedback: "Justificarse sin escuchar hace que la otra persona sienta que sus sentimientos no importan." },
            { texto: "«Ajá, sí, dime qué quieres hacer» (sin dejar de mirar la pantalla).", puntos: 20, feedback: "Oír mientras miras una pantalla comunica desinterés aunque digas que sí escuchas." }
        ]
    },
    {
        categoria: "Familia",
        titulo: "4. Un familiar menor te cuenta un problema que para ti parece pequeño",
        pregunta: "Está triste porque tuvo un malentendido en su salón. ¿Cómo lo acompañas?",
        opciones: [
            { texto: "«Cuando crezcas vas a ver que eso no es nada comparado con los problemas reales».", puntos: 10, feedback: "Comparar dolores invalida lo que esa persona está viviendo hoy." },
            { texto: "«Gracias por contarme. Entiendo que te haya dolido; ¿qué te gustaría hacer mañana al respecto?»", puntos: 100, feedback: "¡Maravilloso! Agradeces su confianza, validas su emoción y fortaleces su criterio propio." },
            { texto: "Cambias de tema rápidamente para que se le olvide.", puntos: 30, feedback: "Evadir la emoción impide que aprenda a expresarse en confianza contigo." }
        ]
    }
];

let escenarioActual = 0;
let puntajes = [0, 0, 0, 0];

function actualizarMedidor() {
    const total = puntajes.reduce((a, b) => a + b, 0);
    const promedio = Math.round(total / escenarios.length);
    const barra = document.getElementById('barra-empatia');
    const label = document.getElementById('texto-empatia');
    if (barra) barra.style.width = promedio + '%';
    if (label) label.textContent = promedio + '% de empatía acumulada';
}

function cargarEscenario(idx) {
    escenarioActual = idx;
    const data = escenarios[idx];
    const cont = document.getElementById('simulador-box');
    if (!cont) return;

    let botonesHtml = data.opciones.map((op, i) => `
        <button class="btn" style="width:100%; justify-content:flex-start; text-align:left; background:var(--cream-white); color:var(--text-dark); border:1.5px solid var(--usu-koubai); margin-bottom:0.75rem;"
            onclick="evaluarOpcion(${i})">
            ${op.texto}
        </button>
    `).join('');

    cont.innerHTML = `
        <span class="pill-badge badge-purple">Escenario ${idx + 1} de ${escenarios.length} · ${data.categoria}</span>
        <h3 style="font-size:1.65rem; margin-bottom:0.5rem;">${data.titulo}</h3>
        <p style="margin-bottom:1.2rem; font-weight:600; color:var(--soldier-green);">${data.pregunta}</p>
        <div>${botonesHtml}</div>
        <div id="feedback-simulador" style="margin-top:1rem;"></div>
    `;
}

function evaluarOpcion(opIdx) {
    const op = escenarios[escenarioActual].opciones[opIdx];
    puntajes[escenarioActual] = op.puntos;
    actualizarMedidor();

    const fb = document.getElementById('feedback-simulador');
    const color = op.puntos === 100 ? 'var(--soldier-green)' : 'var(--usu-koubai)';
    const siguienteIdx = (escenarioActual + 1) % escenarios.length;

    fb.innerHTML = `
        <div style="background:${color}; color:var(--cream-white); padding:1.2rem 1.4rem; border-radius:16px;">
            <strong>Nivel de escucha empática en esta respuesta: ${op.puntos}%</strong><br>
            <p style="margin:0.4rem 0 0.9rem;">${op.feedback}</p>
            <button onclick="cargarEscenario(${siguienteIdx})" class="btn" style="background:var(--cream-white); color:var(--text-dark); padding:0.55rem 1.2rem; font-size:0.84rem; width:auto;">
                Siguiente pregunta →
            </button>
        </div>
    `;
}

function calcularTestAcuerdos() {
    const checks = document.querySelectorAll('.check-acuerdo:checked').length;
    const total = document.querySelectorAll('.check-acuerdo').length;
    const res = document.getElementById('resultado-test');
    if (!res) return;
    const pct = Math.round((checks / total) * 100);
    res.style.display = 'block';
    res.innerHTML = `<strong>Tu puntaje de escucha consciente hoy es ${pct}% (${checks}/${total} hábitos aplicados).</strong><br>
    ${pct >= 80 ? '¡Increíble! Eres un referente de respeto y empatía en tu entorno.' : 'Vas por muy buen camino: elige uno de los acuerdos faltantes para practicarlo hoy mismo.'}`;
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('simulador-box')) {
        cargarEscenario(0);
        actualizarMedidor();
    }
});
