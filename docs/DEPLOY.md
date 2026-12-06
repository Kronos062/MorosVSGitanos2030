# Despliegue de Crónicas del Abismo

## GitHub Pages

El repositorio y la URL pública conservan su identificador histórico para que los enlaces existentes y el origen de los guardados sigan funcionando. [Abrir Crónicas del Abismo](https://kronos062.github.io/MorosVSGitanos2030/).

Las pull requests a `main` ejecutan la comprobación de tipos, las pruebas unitarias y el build con Node 22. Un push a `main` compila y publica `dist/` mediante el entorno `github-pages`.

Después de publicar, el workflow compara el HTML y el manifiesto públicos con sus sumas SHA-256 de compilación y comprueba que se sirven un sprite y un sonido desde la ruta del juego.

En la configuración de Pages del repositorio, selecciona **GitHub Actions** como origen de publicación. Para repetir el despliegue, ejecuta el workflow **Build and deploy GitHub Pages** sobre `main`.

## Opción A · Subir el sitio ya construido (recomendada)
Descomprime el ZIP de producción de Crónicas del Abismo y sube **todo su contenido** (`index.html` + carpeta `assets/`, manifiesto web y demás archivos generados) a cualquier hosting estático (Netlify, Vercel, GitHub Pages, Cloudflare Pages, itch.io HTML5, un Nginx/Apache…). Funciona tanto en la raíz del dominio como en una subcarpeta (las rutas son relativas).

Requisitos: servirlo por HTTP(S). Abrir `index.html` con doble clic (`file://`) arranca el juego, pero el navegador bloquea la carga de música, sonidos y sprites.

Recomendado en el servidor:
- Caché larga para `assets/music/*`, `assets/sounds/*` y `assets/sprites/*.png`.
- **Sin** caché larga para `index.html` ni `assets/sprites/manifest.json` (así los sprites nuevos se ven al desplegar).

## Opción B · Construir desde el proyecto
```
npm ci
npm run build        # genera dist/
npm run preview      # prueba local en http://localhost:4173
```
Node 22 recomendado. En Netlify/Vercel: comando `npm run build`, carpeta de salida `dist`.

## Comprobaciones antes de publicar
```
npm run test:unit
npm run test:e2e                                      # requiere playwright, numpy, pillow y Chromium
python3 tests/e2e/prod_smoke.py https://tu-dominio/    # smoke test contra el sitio publicado
```

Las suites de navegador arrancan Vite en desarrollo en el puerto 4173. Para preparar Chromium, ejecuta `python3 -m playwright install chromium`. Si quieres usar un Chromium o Microsoft Edge instalado, indica la ruta de su ejecutable en `MVG_E2E_BROWSER`.

## Notas
- El juego guarda el progreso en el navegador del jugador (localStorage). No hay backend.
- En el servidor de desarrollo, `?spritedebug` habilita las herramientas de prueba y desactiva el guardado de progreso de la partida. Las semillas manuales también son de desarrollo y desactivan ese guardado. La semilla automática se puede consultar desde Pausa.
- Los sprites se declaran en `assets/sprites/manifest.json`. El build copia el manifiesto y sus recursos desde `public/assets`.
