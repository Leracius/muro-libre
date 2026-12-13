# Muro Libre

Muro de publicaciones anónimas en español. Elegí un alias, escribí hasta 280 caracteres y reaccioná a lo que publica la comunidad.

[Ejecutar la demo](#demo-local) · [Configuración de la API](#ejecutar-la-versión-full-stack) · [Publicar en GitHub Pages](#publicar-en-github-pages)

![Muro Libre con formulario de publicación y feed](docs/muro-libre.png)

## Demo local

Necesitás Node.js 22 y npm.

```bash
git clone https://github.com/Leracius/muro-libre.git
cd muro-libre
npm ci
npm run dev
```

Abrí [localhost:5173](http://localhost:5173). Sin `VITE_API_URL`, el muro carga tres publicaciones de ejemplo y guarda publicaciones y reacciones en el navegador.

## Ejecutar la versión full stack

1. Levantá MongoDB y la versión actualizada de la API de Muro Libre en `api-101` (repositorio privado). El despliegue histórico usa otro contrato. Para probar el frontend sin acceso a la API, usá la demo local.
2. Creá `.env.local` en este repo con `VITE_API_URL=http://localhost:3001`. La variable es pública y queda integrada en el build.
3. Ejecutá `npm run dev`. La API debe permitir `http://localhost:5173` en `CORS_ORIGINS`.

```mermaid
flowchart LR
    B[Navegador] --> UI[React y Vite]
    UI -->|Demo local| S[localStorage]
    UI -->|HTTP JSON| API[Express y TypeScript]
    API -->|Mongoose| DB[(MongoDB)]
```

El feed usa un cursor para traer publicaciones anteriores. Publicar y reaccionar actualiza la vista con la respuesta del servidor. Si una escritura falla, el formulario conserva el texto o permite reintentar la reacción. Cada navegador recuerda los «Me gusta» de hasta 500 publicaciones recientes. La API limita la frecuencia de escrituras por IP y permite participar con un alias.

La interfaz usa tipografía de cartel, colores planos y sombras duras, con una columna para móvil. La referencia visual fue la [landing de Felu Web](https://feluweb.com/cono-sur/hola/).

## Pruebas

```bash
npm run build
npx playwright install chromium
npm test
```

Playwright verifica en un navegador la publicación, la reacción, su persistencia al recargar y el ancho de la vista móvil. Para probar con una API de desarrollo, exportá `VITE_API_URL` y permití `http://127.0.0.1:4173` en el CORS de la API. Esa prueba escribe una publicación en la base configurada.

## Publicar en GitHub Pages

1. En **Settings → Pages → Build and deployment**, elegí **GitHub Actions** como origen.
2. Para una demo que persista entre distintos navegadores, desplegá la API con una base de ejemplo separada y asigná su URL a la variable de repositorio `VITE_API_URL` en **Settings → Secrets and variables → Actions → Variables**. Configurá la API para aceptar el origen `https://leracius.github.io`. Sin esa variable, el flujo publica la demo local.
3. Ejecutá **Publicar demo en GitHub Pages** desde **Actions**. Copiá el enlace que devuelve el despliegue en la descripción y al comienzo de este README. Fijá el repo en tu perfil de GitHub.
