/* ============================================
   admin-vista.js — Barra "Ver panel como..." solo para el ADMINISTRADOR
   Le permite saltar entre los 4 paneles sin volver a iniciar sesión.
   Se agrega con UNA línea en los 4 dashboards (debajo de db.js).
   ============================================ */
(function () {
  document.addEventListener('DOMContentLoaded', async () => {
    const p = await getPerfilActual();
    if (!p || p.rol !== 'admin') return;          // nadie más ve esta barra

    const vistas = [
      ['Admin', 'dashboard-admin.html'],
      ['Coordinador', 'dashboard-coordinador.html'],
      ['Participante', 'dashboard-participante.html'],
      ['Ponente', 'dashboard-ponente.html']
    ];
    const actual = window.location.pathname.split('/').pop();

    const barra = document.createElement('div');
    barra.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:9999;' +
      'background:#2b2b2b;color:#fff;padding:8px 14px;border-radius:30px;' +
      'box-shadow:0 4px 15px rgba(0,0,0,.35);display:flex;align-items:center;gap:6px;' +
      'flex-wrap:wrap;justify-content:center;max-width:96vw;font-size:.85rem;';
    barra.title = 'Modo administrador: verás el panel de cada rol con tu cuenta';
    barra.innerHTML = '<span style="margin-right:4px;">👁 Ver panel como:</span>' + vistas.map(([nombre, archivo]) => {
      const esActual = archivo === actual;
      return `<a href="${archivo}" style="text-decoration:none;padding:6px 12px;border-radius:20px;font-weight:bold;` +
        (esActual ? 'background:#C9A227;color:#2b2b2b;' : 'background:#444;color:#fff;') + `">${nombre}</a>`;
    }).join('');
    document.body.appendChild(barra);
    document.body.style.paddingBottom = '90px';   // para que la barra no tape el contenido
  });
})();