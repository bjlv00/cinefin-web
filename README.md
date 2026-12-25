# Cinefin Web (PWA)

Cliente web ligero e instalable (**Progressive Web App**) para servidores **Jellyfin**, con estética nocturna de cine de autor inspirada en **Cinefin TV**.

## Características

- **Sin compilación (zero-build)**: solo `HTML`, `CSS` y `JS` plano; se sirve desde cualquier servidor estático (NAS, Caddy, Nginx, GitHub Pages o `python3 -m http.server`).
- **Instalable en móvil, tablet y ordenador** mediante `manifest.json` y `sw.js`.
- **Inicio curatorial**: carrusel hero con las mejor valoradas de las últimas 20 añadidas, *Ver más tarde*, *Joyas por descubrir*, *Efemérides*, filas de temporada (Navidad / Halloween), temporada de premios del año en curso (Goya, Oscar, Cannes, Venecia / San Sebastián), festival rotativo, *Seguir viendo*, *Próximos episodios*, *Colecciones* y series recientes.
- **Ficha completa**: puntuaciones IMDb / Rotten Tomatoes y enlace a FilmAffinity (por restricciones CORS del navegador no se consulta FilmAffinity directamente), hora estimada de fin (*Termina a las…*), selector de versión, botones **Reproducir en español**, **Con subtítulos** y **Desde el inicio**, pestañas de temporadas en series y filas inferiores ordenadas: **1. Afines → 2. Más del director → 3. En colecciones**.
- **Catálogo, ruleta y búsqueda**: filtros por década, duración (*Tengo 90 min*), país en español y género real del servidor.
- **Reproductor HTML5 + `hls.js`**: cambio Direct Play / HLS, selector de subtítulos, capítulos, velocidad (`0.75x–1.5x`), temporizador de apagado, tarjeta de pausa informativa, panel de diagnóstico y `Esc` para ocultar controles antes de salir.
- **Salvapantallas limpio** con fondos de películas y animación Ken Burns.
- **Idiomas**: selector en vivo **Español / English**.

## Uso rápido

```bash
cd cinefin-web
python3 -m http.server 8088
```

Abre `http://localhost:8088` e introduce la URL de tu servidor Jellyfin y tus credenciales (o usa **Quick Connect**).

> **Nota sobre CORS / contenido mixto**: si alojas Cinefin Web bajo `https://`, tu servidor Jellyfin también deberá servirse por `https://` para evitar bloqueos de contenido mixto en el navegador.

## Licencia

Distribuido bajo licencia **GNU General Public License v3.0 (GPL-3.0)** — consulta [LICENSE](./LICENSE).

Proyecto independiente, no afiliado con Jellyfin. Usa [`hls.js`](https://github.com/video-dev/hls.js) (Apache-2.0) vía CDN para reproducción HLS en navegadores sin soporte nativo.
