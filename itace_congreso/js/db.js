// Cliente único de Supabase. Mantiene los alias `sb` y `supabase` usados
// por los dashboards existentes para no cambiar sus funciones principales.
const SUPABASE_URL = 'https://okjubvetcvcfamirmkkp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jX7RlR6dAhXziMg6Rqxfqw_EU1i77SD';

if (!window.supabaseClient) {
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    throw new Error('No se cargó Supabase JS. Revisa el CDN antes de js/db.js.');
  }
  window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
}
window.sb = window.supabaseClient;
window.supabase = window.supabaseClient;
var sb = window.sb;
var supabase = window.sb;

// Utilidad compatible con los dashboards actuales.
function datos(resultado, operacion = 'consultar datos') {
  if (!resultado) return null;
  if (resultado.error) {
    console.error(`Error al ${operacion}:`, resultado.error);
    return null;
  }
  return resultado.data;
}
function msgError(error) {
  return error?.message || error?.details || 'Ocurrió un error inesperado.';
}
function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}
function horaCorta(hora) { return String(hora || '').slice(0, 5); }
function fechaHoraEvento(evento) {
  return new Date(`${evento.fecha}T${horaCorta(evento.hora) || '00:00'}:00`);
}

// Perfil autenticado: el rol se obtiene de public.perfiles, nunca del formulario.
async function getPerfilActual() {
  const { data: authData, error: authError } = await sb.auth.getUser();
  if (authError || !authData?.user) return null;
  const { data, error } = await sb.from('perfiles').select('*').eq('id', authData.user.id).single();
  if (error) {
    console.error('No se pudo cargar el perfil:', error);
    return null;
  }
  const perfil = { ...data, id: authData.user.id, email: authData.user.email };
  setUsuarioActual(perfil);
  return perfil;
}

async function getUsuarios() {
  const { data, error } = await sb.from('perfiles').select('*').order('creado_en', { ascending: false });
  if (error) { console.error('Error getUsuarios:', error); return []; }
  return data || [];
}
// Los roles y perfiles no se modifican desde funciones genéricas del navegador.
async function setUsuarios() {
  console.warn('La modificación de perfiles/roles debe realizarse mediante una operación administrativa segura.');
  return null;
}
async function getEventos() { const { data, error } = await sb.from('eventos').select('*'); if (error) console.error(error); return data || []; }
async function setEventos(nuevoEvento) { const { data, error } = await sb.from('eventos').insert([nuevoEvento]).select(); if (error) console.error(error); return error ? null : data; }
async function getInscripciones() { const { data, error } = await sb.from('inscripciones').select('*'); if (error) console.error(error); return data || []; }
async function setInscripciones(nuevaInscripcion) { const { data, error } = await sb.from('inscripciones').insert([nuevaInscripcion]).select(); if (error) console.error(error); return error ? null : data; }
async function getPonencias() { const { data, error } = await sb.from('ponencias').select('*'); if (error) console.error(error); return data || []; }
async function setPonencias(nuevaPonencia) { const { data, error } = await sb.from('ponencias').insert([nuevaPonencia]).select(); if (error) console.error(error); return error ? null : data; }
async function getAnuncios() { const { data, error } = await sb.from('anuncios').select('*'); if (error) console.error(error); return data || []; }
async function setAnuncios(nuevoAnuncio) { const { data, error } = await sb.from('anuncios').insert([nuevoAnuncio]).select(); if (error) console.error(error); return error ? null : data; }

function idUnico() { return Date.now() + Math.floor(Math.random() * 1000); }
function getUsuarioActual() { return JSON.parse(localStorage.getItem('usuarioActual') || 'null'); }
function setUsuarioActual(usuario) { localStorage.setItem('usuarioActual', JSON.stringify(usuario)); }
async function cerrarSesion() {
  await sb.auth.signOut();
  localStorage.removeItem('usuarioActual');
  window.location.href = 'index.html';
}
async function protegerRol(rolesPermitidos = []) {
  const user = await getPerfilActual();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (rolesPermitidos.length && !rolesPermitidos.includes(user.rol)) {
    alert('No tienes permiso para acceder a esta sección.');
    const destinos = { admin:'dashboard-admin.html', coordinador:'dashboard-coordinador.html', ponente:'dashboard-ponente.html', participante:'dashboard-participante.html', visitante:'dashboard-visitante.html' };
    window.location.href = destinos[user.rol] || 'index.html';
    return null;
  }
  return user;
}

// Registro de auditoría conservando el esquema utilizado por los dashboards.
async function registrarHistorial(accion, detalle) {
  const usuario = getUsuarioActual();
  const { error } = await sb.from('historial').insert([{
    usuario_id: usuario?.id || null,
    usuario: usuario?.nombre || 'Sistema',
    rol: usuario?.rol || 'sistema',
    accion,
    detalle
  }]);
  if (error) console.warn('No se pudo registrar el historial:', error.message);
}
