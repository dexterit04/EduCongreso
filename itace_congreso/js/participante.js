const usuario = protegerRol(['participante']);
if (!usuario) throw new Error('Acceso denegado');

document.getElementById('nombreUsuario').textContent = usuario.nombre;

// Navegación
document.querySelectorAll('.sidebar nav a[data-sec]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.seccion').forEach(s => s.style.display = 'none');
    document.getElementById('seccion-' + a.dataset.sec).style.display = 'block';
    document.querySelectorAll('.sidebar nav a').forEach(x => x.classList.remove('activa'));
    a.classList.add('activa');
  });
});

function renderEventos() {
  const eventos = getEventos();
  const inscripciones = getInscripciones();
  const misInscripciones = inscripciones.filter(i => i.usuarioId === usuario.id);
  const grid = document.getElementById('listaEventos');

  grid.innerHTML = eventos.map(e => {
    const yaInscrito = misInscripciones.some(i => i.eventoId === e.id);
    return `
      <div class="evento-card">
        <h3>${e.titulo}</h3>
        <p class="info"><strong>Modalidad:</strong> ${e.modalidad}</p>
        <p class="info"><strong>Ponente:</strong> ${e.ponente}</p>
        <p class="info"><strong>Fecha:</strong> ${e.fecha} a las ${e.hora}</p>
        <p class="info"><strong>Lugar:</strong> ${e.lugar}</p>
        ${yaInscrito 
          ? `<span class="inscrito">✓ Inscrito</span>` 
          : `<button class="btn-sm btn-verde" onclick="inscribirse(${e.id}, '${e.titulo}')">Inscribirse</button>`}
      </div>
    `;
  }).join('');
}

window.inscribirse = (eventoId, eventoTitulo) => {
  const inscripciones = getInscripciones();
  if (inscripciones.some(i => i.usuarioId === usuario.id && i.eventoId === eventoId)) return;
  
  inscripciones.push({
    id: idUnico(),
    usuarioId: usuario.id,
    usuarioNombre: usuario.nombre,
    eventoId: eventoId,
    eventoTitulo: eventoTitulo,
    asistio: false
  });
  setInscripciones(inscripciones);
  alert('¡Te has inscrito exitosamente al evento!');
  renderEventos();
};

function renderConstancias() {
  const inscripciones = getInscripciones().filter(i => i.usuarioId === usuario.id);
  const tbody = document.getElementById('tablaConstancias');
  if (inscripciones.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3">Aún no estás inscrito a ningún evento.</td></tr>';
    return;
  }
  tbody.innerHTML = inscripciones.map(i => `
    <tr>
      <td>${i.eventoTitulo}</td>
      <td>${getEventos().find(e => e.id === i.eventoId)?.fecha || '-'}</td>
      <td><button class="btn-sm btn-descarga" onclick="alert('Descargando constancia...')">Descargar</button></td>
    </tr>
  `).join('');
}

renderEventos();
renderConstancias();