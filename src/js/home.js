import { cargarParciales } from './main.js';
import { api } from './api.js';
import { obtenerUsuario, guardarSesion, obtenerToken } from './sesion.js';
import { obtenerModulos } from './datos.js';
import { obtenerEquipos } from './datos_equipo.js';
import { puedeEntrar, normalizarRol } from './permisos.js';

document.addEventListener('DOMContentLoaded', async () => {
  await cargarParciales({ mostrarNav: true });

  const bienvenidaEl = document.getElementById('mensaje-bienvenida');
  const subtituloEl = document.getElementById('subtitulo-bienvenida');
  const rolBadgeEl = document.getElementById('rol-badge');
  const usuarioLocal = obtenerUsuario();

  let rolActual = usuarioLocal?.role ?? usuarioLocal?.rol ?? '';

  if (usuarioLocal) {
    const nombreLocal =
      usuarioLocal.name?.split(' ')[0] ||
      usuarioLocal.nombre_usuario ||
      usuarioLocal.correo ||
      '';
    if (bienvenidaEl && nombreLocal) {
      bienvenidaEl.textContent = `Bienvenido(a), ${nombreLocal}`;
    }
    if (rolBadgeEl && rolActual) {
      rolBadgeEl.textContent = String(rolActual).toUpperCase();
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
    rolActual = yo.role || yo.rol || usuarioActualizado.role || usuarioActualizado.rol || rolActual;

    if (bienvenidaEl) {
      bienvenidaEl.textContent = `Bienvenido(a), ${primerNombre}`;
    }
    if (rolBadgeEl && rolActual) {
      rolBadgeEl.textContent = String(rolActual).toUpperCase();
    }
    if (subtituloEl) {
      subtituloEl.textContent = rolActual
        ? `Sesión activa con perfil de ${rolActual}.`
        : 'Sesión activa.';
    }
  } catch (e) {
    console.error(e.message);
    if (subtituloEl) {
      subtituloEl.textContent = e.message;
    }
  }

  const rolNormalizado = normalizarRol(rolActual);
  const esInventario = (mod) =>
    mod.id === 2 ||
    mod.nombre === 'Inventario de Equipos' ||
    mod.titulo === 'Inventario de Equipos' ||
    String(mod.ruta || '').includes('equipos.html');

  const modulosContainer = document.getElementById('modulos-grid');
  let equiposLista = [];
  let errorEquipos = '';

  try {
    equiposLista = await obtenerEquipos();
  } catch (errEq) {
    errorEquipos = errEq.message;
  }

  if (modulosContainer) {
    try {
      const modulosOriginales = await obtenerModulos();

      const modulosFiltrados = modulosOriginales
        .filter((mod) => {
          if (esInventario(mod)) return true;
          const pagina = String(mod.ruta || '')
            .split('/')
            .pop()
            .split('?')[0]
            .replace('.html', '');
          return puedeEntrar(pagina, rolNormalizado);
        })
        .map((mod) => {
          if (esInventario(mod)) {
            return {
              ...mod,
              ruta: 'equipos.html',
              total: equiposLista.length,
            };
          }
          return mod;
        });

      if (!modulosFiltrados.length) {
        modulosContainer.innerHTML = `<p>No hay módulos disponibles para tu perfil.</p>`;
      } else {
        modulosContainer.innerHTML =
          (errorEquipos
            ? `<p class="error-banner" style="grid-column: 1 / -1; color: #b91c1c;">${errorEquipos}</p>`
            : '') +
          modulosFiltrados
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
    if (errorEquipos) {
      tbodyEquipos.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 1.5rem; color: #b91c1c;">
            ${errorEquipos}
          </td>
        </tr>
      `;
    } else if (!equiposLista || equiposLista.length === 0) {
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
  }
});