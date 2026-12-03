# Normativa docente

Herramienta web **gratuita** para docentes de ESO, Bachillerato y FP que reúne la normativa educativa estatal (BOE) y andaluza (BOJA). Busca una duda y muestra el **texto literal** de los artículos que la regulan, con enlace al diario oficial.

## Cómo funciona

```
data/normas.json      catálogo: fichas, puntos clave y de dónde descargar cada norma
        │
        ▼  scripts/fetch_textos.mjs   (cada lunes, en GitHub Actions)
data/textos/<id>.json texto literal troceado por artículos
        │
        ▼  scripts/build.mjs
site/data/*.json      datos que carga la web
        │
        ▼  GitHub Pages
site/index.html       web estática: buscador en el navegador, sin servidor
```

- **BOE**: se usa la [API de datos abiertos de legislación consolidada](https://www.boe.es/datosabiertos/), que da el texto vigente actualizado de cada artículo.
- **BOJA**: no publica texto consolidado por API. Se descarga la disposición original (HTML o PDF) y se trocea por artículos. Si una norma andaluza se ha modificado después, hay que revisarlo a mano.
- **Novedades**: `scripts/check_novedades.mjs` revisa cada semana los sumarios del BOE y del BOJA y abre un aviso (issue) con las disposiciones que parecen educativas.
- **Coste**: 0 €. GitHub Pages y GitHub Actions son gratuitos para repositorios públicos.

## Añadir una norma

1. Añade una entrada a `data/normas.json` con `id`, títulos, `ambito`, `etapas`, `temas`, `puntos` y `fuente`:
   - BOE: `{"tipo": "boe", "id": "BOE-A-2022-4975"}`
   - BOJA en PDF: `{"tipo": "boja_pdf", "candidatos": ["https://…pdf"], "debe_contener": "Decreto 102/2023"}`
   - BOJA en HTML: `{"tipo": "boja_html", "url": "https://www.juntadeandalucia.es/boja/…", "debe_contener": "…"}`
   `debe_contener` evita guardar un documento equivocado: si el texto no lo incluye, se descarta.
2. Ejecuta `npm run textos <id>` y `npm run build`.
3. Abre una pull request.

## Desarrollo local

Requiere Node 20 o superior y `pdftotext` (paquete `poppler-utils`).

```
npm ci
npm test
npm run textos      # descarga todas las normas
npm run build
npx serve site      # o cualquier servidor estático
```

## Puesta en marcha en GitHub

- **Settings → Pages → Source: GitHub Actions** para publicar la web. En el plan gratuito de GitHub, Pages solo funciona con repositorios públicos.
- **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**, para que la actualización semanal pueda proponer cambios.

## Asistente IA (gratuito)

El botón «Redactar respuesta con IA» envía la pregunta y los artículos que ha encontrado el buscador a un pequeño servicio en `worker/` (Cloudflare Workers, plan Free). El modelo (Gemma 4 en Workers AI) redacta la respuesta usando **solo** esos artículos y los cita con [1], [2]…

- Coste 0 €: el plan gratuito incluye 10.000 neuronas al día (unas 500 preguntas). Si se agota, la web lo avisa y el buscador sigue funcionando. El cupo se renueva a las 00:00 UTC.
- Límite de 6 preguntas por minuto y por persona, para repartir el cupo.
- Puesta en marcha:
  1. Crea una cuenta gratuita en Cloudflare.
  2. En `worker/wrangler.toml`, ajusta `ORIGEN` a la dirección de la web.
  3. Desde `worker/`: `npx wrangler login` y `npx wrangler deploy`.
  4. Copia la URL que devuelve en `site/config.js` (`window.ASISTENTE_URL`).

Mientras `ASISTENTE_URL` esté vacío, el botón no aparece.

## Próximas fases

- Seguir ampliando el catálogo: instrucciones de inicio de curso, permisos y licencias del profesorado andaluz, plurilingüismo.
- Alternativa sin servidor: modelo dentro del navegador (WebLLM) para equipos con WebGPU, sin límites diarios.

## Aviso

Recurso orientativo sin ánimo de lucro. Los puntos clave son resúmenes; la referencia válida es siempre el texto publicado en el BOE o el BOJA.
