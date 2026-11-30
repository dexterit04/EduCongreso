// Autenticación Congreso Educa+ mediante Supabase Auth.
// Los perfiles se crean con el trigger al_crear_usuario configurado en Supabase.

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const boton = loginForm.querySelector('button[type="submit"]');
    if (boton) boton.disabled = true;
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: perfil, error: perfilError } = await sb.from('perfiles').select('*').eq('id', data.user.id).single();
      if (perfilError) throw new Error('La cuenta inició sesión, pero no se encontró su perfil. Contacta al administrador. ' + perfilError.message);
      const usuario = { ...perfil, id: data.user.id, email: data.user.email };
      setUsuarioActual(usuario);
      const destinos = {
        admin: 'dashboard-admin.html', coordinador: 'dashboard-coordinador.html',
        participante: 'dashboard-participante.html', ponente: 'dashboard-ponente.html',
        visitante: 'dashboard-visitante.html'
      };
      alert(`Bienvenido(a) ${usuario.nombre} al Congreso Educa+\nRol: ${usuario.rol.toUpperCase()}`);
      window.location.href = destinos[usuario.rol] || 'index.html';
    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      alert(err.message || 'No fue posible iniciar sesión.');
    } finally { if (boton) boton.disabled = false; }
  });
}

const regForm = document.getElementById('regForm');
if (regForm) {
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('rNombre').value.trim();
    const email = document.getElementById('rEmail').value.trim().toLowerCase();
    const institucion = document.getElementById('rInst')?.value.trim() || '-';
    const curp = document.getElementById('rCurp')?.value.trim() || '';
    const password = document.getElementById('rPass').value;
    const boton = regForm.querySelector('button[type="submit"]');
    if (!nombre || !email || password.length < 6) {
      alert('Completa los campos obligatorios. La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (boton) boton.disabled = true;
    try {
      // El rol público es siempre participante. No se confía en selects ni códigos del navegador.
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { nombre, institucion, curp } }
      });
      if (error) throw error;
      if (data.user && !data.session) {
        alert('Registro recibido. Revisa tu correo para confirmar la cuenta y después inicia sesión.');
      } else {
        alert('¡Registro exitoso al Congreso Educa+! Tu perfil se creó como PARTICIPANTE.');
      }
      window.location.href = 'login.html';
    } catch (err) {
      console.error('Error al registrar:', err);
      alert(err.message || 'Ocurrió un error al registrar el usuario.');
    } finally { if (boton) boton.disabled = false; }
  });
}

// Mantener la caché visual sincronizada con la sesión persistente de Supabase.
sb.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT' || !session) localStorage.removeItem('usuarioActual');
});
