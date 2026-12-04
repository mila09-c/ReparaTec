# ReparaTec — Frontend

Aplicación web frontend para la gestión de soporte técnico, control de inventario de equipos, administración de usuarios y operación del taller, construida con **HTML5**, **CSS3**, **JavaScript (ES Modules)** y **Vite**, conectada a la API REST del backend.

## Descripción

La motivación principal fue centralizar y agilizar el seguimiento de reparaciones, equipos tecnológicos, componentes, donaciones y control de acceso de usuarios dentro de un entorno institucional o de laboratorio.
Se desarrolló una interfaz modular mediante la carga dinámica de parciales (`header.html` y `footer.html`), control de sesión y permisos en el cliente, consumo de rutas `/api/...` con `Bearer Token` y vistas dedicadas para cada módulo.

## Tecnologías Utilizadas

- HTML5
- CSS3
- JavaScript (ES Modules)
- Vite
- Cliente HTTP (`api.js` y `datos.js`)

## Requisitos Previos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Node.js instalado
- Backend de ReparaTec2 en ejecución (por ejemplo, en `http://localhost:8080`)
- Editor de código (recomendamos VS Code)

## Instalación

1. Clona este repositorio:

- `git clone https://github.com/mila09-c/ReparaTec.git`

2. Navega a la carpeta del proyecto:

- `cd ReparaTec`

3. Configura las variables de entorno copiando `.env.example` a `.env.local` (o `.env`) y ajusta la URL base del backend si es necesario:

- `cp .env.example .env.local`

4. Instala las dependencias:

- `npm install`

5. Inicia el servidor de desarrollo:

- `npm run dev`

## Uso

1. Asegúrate de tener levantado el backend (y configurados los orígenes permitidos en el backend si aplica).
2. Ejecuta `npm run dev` en la terminal dentro de la carpeta del proyecto.
3. Abre en tu navegador la URL local que indica Vite (por ejemplo, `http://localhost:5173`).
4. Inicia sesión desde `login.html` o regístrate desde `registro.html` para manejar la sesión y navegar por `home.html` y los módulos del sistema.

## Características

- Estructura modular y limpia con JavaScript (ES Modules) y Vite
- Encabezado y pie de página cargados desde `public/partials/` (`header.html` y `footer.html`)
- Manejo de sesión, protección de rutas y permisos (`sesion.js`, `proteccion.js`, `permisos.js`)
- Consumo de endpoints `/api/...` con envío de `Bearer Token` (`api.js`, `datos.js` y módulos `*-api.js` / `*.js`)
- Hojas de estilo separadas por vista/componente (`global.css`, `index.css`, `login.css`, `home.css`, `usuarios.css`, `header.css`, `footer.css`)
- Vistas para usuarios, equipos, componentes, asignaciones, beneficiarios, diagnósticos, donaciones, evaluaciones, historial de equipos, reparaciones y solicitudes

## Estructura del Proyecto

- `index.html`, `login.html`, `registro.html`, `home.html`, `contact.html`: Vistas de acceso, inicio y contacto
- `usuarios-lista.html`, `usuario-detalle.html`, `usuario-form.html`: Gestión de usuarios
- `equipos.html`, `detalle-equipo.html`, `formulario-equipo.html`, `historial-equipos.html`: Gestión y seguimiento de equipos
- `componentes.html`, `beneficiarios.html`, `donaciones.html`, `solicitudes.html`, `asignaciones.html`, `diagnosticos.html`, `reparaciones.html`, `evaluaciones.html`: Vistas operativas y de catálogos
- `public/partials/`: `header.html` y `footer.html` (además de `public/image/`, `favicon.svg` e `icons.svg`)
- `src/css/`: `footer.css`, `global.css`, `header.css`, `home.css`, `index.css`, `login.css`, `usuarios.css`
- `src/js/`: `api.js`, `datos.js`, `datos_equipo.js`, `taller-datos.js`, `sesion.js`, `proteccion.js`, `permisos.js`, `login.js`, `registro.js`, `home.js`, `usuarios.js`, `equipos-*.js`, `componentes.js`, `beneficiarios.js`, `donaciones.js`, `solicitudes.js`, `asignaciones.js`, `asignaciones-api.js`, `diagnosticos.js`, `reparaciones.js`, `evaluaciones.js`, `historial-equipos.js`, `contact.js`, `main.js`
- `.env.example`, `.env.local`, `package.json`, `vite.config.js`: Configuración del entorno y build con Vite

## Autores

Jessica Cuahutle Romano
jessica.cuahutle.r@gmail.com

Ilde Rayón Cid
ilray930@gmail.com