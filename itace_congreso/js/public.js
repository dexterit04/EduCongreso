document.addEventListener('DOMContentLoaded', () => {
  const u = getUsuarioActual();
  const btn = document.getElementById('btnSesion');

  if (btn && u) {
    const nombresRol = { 
      admin: 'Administrador', 
      coordinador: 'Coordinador', 
      participante: 'Participante', 
      ponente: 'Ponente',
      visitante: 'Visitante' 
    };
    
    btn.textContent = `Ir a mi panel (${nombresRol[u.rol] || u.rol})`;
    
    const destinos = { 
      admin: 'dashboard-admin.html', 
      coordinador: 'dashboard-coordinador.html', 
      participante: 'dashboard-participante.html', 
      ponente: 'dashboard-ponente.html',
      visitante: 'index.html' 
    };
    
    btn.href = destinos[u.rol] || 'index.html';
  }
});