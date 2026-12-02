import { cargarParciales } from './main.js';
import { api } from './api.js';
import { obtenerUsuario, guardarSesion, obtenerToken } from './sesion.js';
import { obtenerModulos } from './datos.js';
import { obtenerEquipos } from './datos_equipo.js';

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true });

  const bienvenidaEl = document.getElementById('mensaje-bienvenida');
  const subtituloEl = document.getElementById('subtitulo-bienvenida');
  const rolBadgeEl = document.getElementById('rol-badge');
  const usuarioLocal = obtenerUsuario();

  if (usuarioLocal) {
    const nombreLocal =
      usuarioLocal.name?.split(' ')[0] ||
      usuarioLocal.nombre_usuario ||
      usuarioLocal.correo ||
      '';
    if (bienvenidaEl && nombreLocal) {
      bienvenidaEl.textContent = `Bienvenido(a), ${nombreLocal}`;
    }
    if (rolBadgeEl && (usuarioLocal.role || usuarioLocal.rol)) {
      rolBadgeEl.textContent = String(usuarioLocal.role || usuarioLocal.rol).toUpperCase();
    }
  }

  try {
    const yo = await api.get('/api/auth/yo');
    const usuarioActualizado = { ...(usuarioLocal || {}), ...yo };
    guardarSesion(obtenerToken(), usuarioActualizado);

    const primerNombre =
      yo.name?.split(' ')[0] ||
      yo.nombre_usuario ||
      yo.correo ||
      'Usuario';
    const rol = yo.role || yo.rol || usuarioActualizado.role || usuarioActualizado.rol || '';

    if (bienvenidaEl) {
      bienvenidaEl.textContent = `Bienvenido(a), ${primerNombre}`;
    }
    if (rolBadgeEl && rol) {
      rolBadgeEl.textContent = String(rol).toUpperCase();
    }
    if (subtituloEl) {
      subtituloEl.textContent = rol
        ? `Sesión activa con perfil de ${rol}.`
        : 'Sesión activa.';
    }
  } catch (e) {
    console.error(e.message);
    if (subtituloEl) {
      subtituloEl.textContent = e.message;
    }
  }

  const modulosContainer = document.getElementById('modulos-grid');
  if (modulosContainer) {
    try {
      const modulosOriginales = await obtenerModulos();
      let equiposLista = [];
      let errorEquipos = '';

      try {
        equiposLista = await obtenerEquipos();
      } catch (errEq) {
        errorEquipos = errEq.message;
      }

      const modulos = modulosOriginales.map((mod) => {
        if (
          mod.id === 2 ||
          mod.nombre === 'Inventario de Equipos' ||
          mod.titulo === 'Inventario de Equipos'
        ) {
          return {
            ...mod,
            ruta: 'equipos.html',
            total: equiposLista.length,
          };
        }
        return mod;
      });

      if (!modulos.length) {
        modulosContainer.innerHTML = `<p>No hay módulos disponibles.</p>`;
      } else {
        modulosContainer.innerHTML =
          (errorEquipos
            ? `<p class="error-banner" style="grid-column: 1 / -1; color: #b91c1c;">${errorEquipos}</p>`
            : '') +
          modulos
            .map(
              (mod) => `
          <article class="module-card">
            <div>
              <div class="module-card-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                <h3 style="font-size: 1.1rem; font-weight: 600;">${mod.titulo || mod.nombre}</h3>
                <span class="badge-count" style="background-color: rgba(37, 99, 235, 0.1); color: var(--color-primario); font-weight: 700; font-size: 0.85rem; padding: 0.25rem 0.65rem; border-radius: 999px;">${mod.total ?? 0}</span>
              </div>
              <p style="font-size: 0.9rem; color: var(--color-texto-suave); margin-bottom: 1.25rem;">${mod.descripcion}</p>
            </div>
            <a href="${mod.ruta}" class="module-link" style="font-weight: 600; font-size: 0.9rem; color: var(--color-primario); display: inline-flex; align-items: center; gap: 0.35rem;">Entrar al módulo &rarr;</a>
          </article>
        `
            )
            .join('');
      }
    } catch (e) {
      modulosContainer.innerHTML = `<p class="error-banner">${e.message}</p>`;
    }
  }

  const tbodyEquipos = document.getElementById('tabla-equipos-body');
  if (tbodyEquipos) {
    try {
      const equiposLista = await obtenerEquipos();
      if (!equiposLista || equiposLista.length === 0) {
        tbodyEquipos.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 1.5rem;">
              No hay equipos registrados.
            </td>
          </tr>
        `;
      } else {
        tbodyEquipos.innerHTML = equiposLista
          .map(
            (eq) => `
          <tr>
            <td><strong>${eq.codigo_inventario ?? eq.Codigo_inventario ?? ''}</strong></td>
            <td>${eq.marca ?? eq.Marca ?? ''} ${eq.modelo ?? eq.Modelo ?? ''}</td>
            <td>${eq.procesador ?? eq.Procesador ?? 'N/D'} / ${eq.memoria_ram ?? eq.Memoria_ram ?? 'N/D'}</td>
            <td>${eq.sistema_operativo ?? eq.Sistema_operativo ?? 'N/D'}</td>
            <td>${eq.perfil ?? eq.Perfil ?? 'N/D'}</td>
            <td><span class="estado-pill">${eq.estado_equipo ?? eq.Estado_equipo ?? ''}</span></td>
          </tr>
        `
          )
          .join('');
      }
    } catch (e) {
      tbodyEquipos.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
            ${e.message}
          </td>
        </tr>
      `;
    }
  }
});