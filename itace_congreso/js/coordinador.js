const DB = {
  get(key) { return JSON.parse(localStorage.getItem(key) || '[]'); },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

function getUsuarios()      { return DB.get('usuarios'); }
function setUsuarios(u)     { DB.set('usuarios', u); }
function getEventos()       { return DB.get('eventos'); }
function setEventos(e)      { DB.set('eventos', e); }
function getInscripciones() { return DB.get('inscripciones'); }
function setInscripciones(i){ DB.set('inscripciones', i); }
function getHistorial()     { return DB.get('historial'); }
function setHistorial(h)    { DB.set('historial', h); }
function getAnuncios()      { return DB.get('anuncios'); }
function setAnuncios(a)     { DB.set('anuncios', a); }
function getPonencias()     { return DB.get('ponencias'); } // Nuevo
function setPonencias(p)    { DB.set('ponencias', p); }     // Nuevo

function idUnico() { return Date.now() + Math.floor(Math.random() * 1000); }

function getUsuarioActual() { return JSON.parse(localStorage.getItem('usuarioActual') || 'null'); }
function setUsuarioActual(u) { localStorage.setItem('usuarioActual', JSON.stringify(u)); }
function cerrarSesion() { localStorage.removeItem('usuarioActual'); window.location.href = 'index.html'; }

function registrarHistorial(usuario, accion, detalle) {
  const historial = getHistorial();
  historial.push({ id: idUnico(), fecha: new Date().toLocaleString(), usuario: usuario.nombre, rol: usuario.rol, accion, detalle });
  setHistorial(historial);
}

function protegerRol(rolesPermitidos) {
  const user = getUsuarioActual();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(user.rol)) {
    alert('No tienes permiso para acceder a esta sección.');
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

// Semilla
(function seed() {
  if (!localStorage.getItem('seeded')) {
    setUsuarios([]); setEventos([]); setInscripciones([]); setHistorial([]); setAnuncios([]); setPonencias([]);
    localStorage.setItem('seeded', '1');
  }
})();