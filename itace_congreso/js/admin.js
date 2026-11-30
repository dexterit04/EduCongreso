// Definir la función de las pestañas arriba de todo
window.mostrarSeccion = function(idSeccion, boton) {
  document.querySelectorAll('.seccion').forEach(s => s.style.display = 'none');
  document.getElementById('seccion-' + idSeccion).style.display = 'block';
  
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));
  boton.classList.add('activo');
};

// Verificar admin
const usuario = protegerRol(['admin']);

// Renderizar datos
function actualizarDatos() {
  const eventos = getEventos();
  const usuarios = getUsuarios();
  const inscripciones = getInscripciones();
  const participantes = usuarios.filter(u => u.rol === 'participante');
  
  // Contadores
  document.getElementById('statEventos').textContent = eventos.length;
  document.getElementById('statParticipantes').textContent = participantes.length;
  document.getElementById('statInscripciones').textContent = inscripciones.length;

  // Tabla Eventos
  document.getElementById('tablaEventos').innerHTML = eventos.map(e => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 1rem;"><strong>${e.titulo}</strong></td>
      <td style="padding: 1rem;"><span style="background:var(--dorado); color:var(--guinda-oscuro); padding:.3rem .6rem; border-radius:12px; font-size:.8rem; font-weight:bold;">${e.modalidad}</span></td>
      <td style="padding: 1rem;">${e.ponente}</td>
      <td style="padding: 1rem;"><button onclick="eliminarEvento(${e.id})" style="background:#c0392b; color:white; border:none; padding:.5rem 1rem; border-radius:4px; cursor:pointer;">Eliminar</button></td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="padding: 2rem; text-align: center;">No hay eventos creados aún.</td></tr>';

  // Tabla Participantes
  document.getElementById('tablaParticipantes').innerHTML = participantes.map(p => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 1rem;">${p.nombre}</td>
      <td style="padding: 1rem;">${p.email}</td>
      <td style="padding: 1rem;">${p.institucion || '-'}</td>
    </tr>
  `).join('') || '<tr><td colspan="3" style="padding: 2rem; text-align: center;">No hay participantes.</td></tr>';

  // Tabla Ponentes
  const ponentesUnicos = [...new Set(eventos.map(e => e.ponente))];
  document.getElementById('tablaPonentes').innerHTML = ponentesUnicos.map(nombre => {
    const eventosDelPonente = eventos.filter(e => e.ponente === nombre).map(e => e.titulo).join(', ');
    return `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 1rem; font-weight: bold;">${nombre}</td>
        <td style="padding: 1rem; font-size: 0.9rem; color: #555;">${eventosDelPonente}</td>
      </tr>
    `;
  }).join('') || '<tr><td colspan="2" style="padding: 2rem; text-align: center;">No hay ponentes.</td></tr>';

  // Tabla Inscripciones
  document.getElementById('tablaInscripciones').innerHTML = inscripciones.map(i => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 1rem;">${i.usuarioNombre || 'Usuario'}</td>
      <td style="padding: 1rem;">${i.eventoTitulo || 'Evento'}</td>
      <td style="padding: 1rem;">${i.asistio ? '<span style="color:green; font-weight:bold;">Asistió</span>' : '<span style="color:orange;">Pendiente</span>'}</td>
      <td style="padding: 1rem;">
        ${!i.asistio ? `<button onclick="confirmarAsistencia(${i.id})" style="background:#27ae60; color:white; border:none; padding:.5rem 1rem; border-radius:4px; cursor:pointer;">Confirmar</button>` : '—'}
      </td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="padding: 2rem; text-align: center;">No hay inscripciones.</td></tr>';

  // Tabla Constancias
  const asistieron = inscripciones.filter(i => i.asistio);
  document.getElementById('tablaConstancias').innerHTML = asistieron.map(i => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 1rem;">${i.usuarioNombre}</td>
      <td style="padding: 1rem;">${i.eventoTitulo}</td>
      <td style="padding: 1rem;"><button onclick="alert('Descargando PDF...')" style="background:var(--guinda); color:white; border:none; padding:.5rem 1rem; border-radius:4px; cursor:pointer;">Descargar</button></td>
    </tr>
  `).join('') || '<tr><td colspan="3" style="padding: 2rem; text-align: center;">No hay constancias.</td></tr>';
}

// Función para crear eventos
const formEvento = document.getElementById('formEvento');
if (formEvento) {
  formEvento.addEventListener('submit', (e) => {
    e.preventDefault();
    const eventos = getEventos();
    eventos.push({
      id: idUnico(),
      titulo: document.getElementById('eTitulo').value,
      modalidad: document.getElementById('eModalidad').value,
      ponente: document.getElementById('ePonente').value,
      fecha: document.getElementById('eFecha').value,
      hora: document.getElementById('eHora').value,
      lugar: document.getElementById('eLugar').value,
      cupo: document.getElementById('eCupo').value
    });
    setEventos(eventos);
    e.target.reset();
    alert('✅ Evento creado');
    actualizarDatos();
  });
}

// Funciones globales para los botones
window.eliminarEvento = function(id) {
  if (!confirm('¿Eliminar evento?')) return;
  setEventos(getEventos().filter(ev => ev.id !== id));
  actualizarDatos();
};

window.confirmarAsistencia = function(id) {
  const inscripciones = getInscripciones();
  const ins = inscripciones.find(i => i.id === id);
  if (ins) {
    ins.asistio = true;
    setInscripciones(inscripciones);
    alert('Asistencia confirmada');
    actualizarDatos();
  }
};

// Iniciar al cargar la página
document.addEventListener('DOMContentLoaded', actualizarDatos);