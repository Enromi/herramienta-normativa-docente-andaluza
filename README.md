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
- **BOJA**: no publica texto consolidado por API. Se descarga la disposición original (HTML o PDF) y se trocea por artículos. Las leyes andaluzas, como la LEA, se toman del BOE, que sí las consolida.
- **Publicación**: la actualización semanal sube los datos a `main` y publica la web sola. Si la descarga pierde más del 15 % de los artículos, no publica y abre una pull request para revisarla.
- **Novedades**: `scripts/check_novedades.mjs` revisa cada semana los sumarios del BOE y del BOJA y abre un aviso (issue) con las disposiciones que parecen educativas.
- **Coste**: 0 €. GitHub Pages y GitHub Actions son gratuitos para repositorios públicos.

## Modificaciones y vigencia

La web indica en cada artículo si su texto es el vigente y qué norma lo cambió:

- **Normas del BOE (y leyes andaluzas consolidadas por el BOE)**: el texto ya es el vigente. De la API se lee qué norma dio la redacción actual de cada artículo y desde cuándo (`mod` en `data/textos/<id>.json`), qué artículos están derogados y el historial de modificaciones de la norma (`historial`). La web muestra «Redacción vigente dada por…» y la cita copiada lo incluye.
- **Decretos, órdenes e instrucciones andaluzas**: el texto descargado es el original. Los cambios se registran en `data/modificaciones.json` (norma, artículos, norma modificadora, enlace, fecha). La descarga semanal intenta extraer de la norma modificadora la nueva redacción (el texto entre «» tras «queda redactado…») y la web la muestra encima del texto original, con un aviso. Si no se puede extraer, avisa y enlaza a la modificación.
- **Detección**: la revisión semanal destaca en su aviso las disposiciones que citan una norma del catálogo. Para lo publicado antes, el flujo *Barrido de modificaciones en el BOJA* (pestaña Actions, lanzamiento manual) recorre los boletines de los años que se indiquen y abre un aviso con lo encontrado.
- **Asistente IA**: recibe junto a cada artículo su estado de vigencia, responde con la redacción vigente y termina con una línea «Actualizaciones:» cuando la respuesta depende de un artículo modificado.

### Títulos de FP: redacción vigente

El BOE no publica texto consolidado de los reales decretos de títulos de FP, así que `scripts/fp_vigente.mjs` (cada lunes, tras `npm run fp`) lo construye:

- Comprueba que el real decreto enlazado es el que establece el título (si no, lo busca por su número y fecha con la dirección ELI del BOE).
- Parte del texto original del BOE y le aplica, por orden de publicación, todo lo que su análisis enumera después: reales decretos que actualizan el título (artículos y módulos sustituidos entre comillas), correcciones de errores («donde dice… debe decir…»), también las de las normas modificadoras, y los cambios comunes de los RD 497 a 500/2024, de los que se extrae y se enseña la parte que afecta a cada título.
- Resultado en `data/fp/vigente/<BOE>.json`: artículos y módulos con su redacción vigente, quién la cambió y la redacción original; la web marca cada módulo o artículo actualizado y permite comparar con el texto original.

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

Al buscar, la web envía la pregunta y los artículos encontrados a un pequeño servicio en `worker/` (Cloudflare Workers, plan Free). El modelo (Gemma 4 en Workers AI) redacta la respuesta usando **solo** esos artículos, los cita con [1], [2]… y tiene en cuenta su vigencia. Mientras no está activo, la web muestra una respuesta rápida sin IA con las frases literales más relevantes.

- Coste 0 €: el plan gratuito incluye 10.000 neuronas al día (unas 500 preguntas). Si se agota, la web lo avisa y el buscador sigue funcionando.
- Límite de 6 preguntas por minuto y por persona, para repartir el cupo. Las respuestas se guardan en el navegador durante la sesión para no gastar cupo repitiendo preguntas.
- Puesta en marcha (una sola vez):
  1. Crea una cuenta gratuita en [Cloudflare](https://dash.cloudflare.com/sign-up). En **Workers & Pages**, acepta el subdominio `workers.dev` que te propone.
  2. Copia el **Account ID** (aparece en la página de inicio de la cuenta, columna derecha, o en Workers & Pages).
  3. En **My Profile > API Tokens > Create Token**, usa la plantilla **Edit Cloudflare Workers** y añade el permiso **Account > Workers AI > Read**. Copia el token.
  4. En GitHub, en **Settings > Secrets and variables > Actions > New repository secret**, crea `CLOUDFLARE_API_TOKEN` (el token) y `CLOUDFLARE_ACCOUNT_ID` (el identificador).
  5. En **Actions > Desplegar asistente IA > Run workflow**. El flujo despliega el asistente, lo prueba, escribe su dirección en `site/config.js` y vuelve a publicar la web.

## Control de calidad del asistente

- `evaluacion/casos.json`: banco de preguntas reales por temas. Para cada una, los artículos que deben llegar al asistente y los datos que debe contener la respuesta (y lo que no). Añade aquí cada pregunta que falle.
- `npm test` comprueba en cada cambio, sin IA, que el buscador entrega los artículos necesarios para todas las preguntas.
- **Actions > Evaluar asistente > Run workflow** pasa el banco por la IA con el código del worker de la rama elegida (sin publicarlo) y revisa cada respuesta: citas válidas, datos clave, avisos de modificaciones, reformas futuras, normas derogadas o en tramitación y preguntas ajenas a la normativa. El informe queda en el resumen de la ejecución. Gasta cupo diario gratuito de Workers AI: lánzalo a mano tras cambiar el buscador, el worker o el modelo. Con el campo «modelo» se puede comparar otro modelo de Workers AI.
- Último resultado completo en `evaluacion/resultados/ultimo.md`.

## Próximas fases

- Seguir ampliando el catálogo: instrucciones de inicio de curso, permisos y licencias del profesorado andaluz, plurilingüismo.
- Alternativa sin servidor: modelo dentro del navegador (WebLLM) para equipos con WebGPU, sin límites diarios.

## Aviso

Recurso orientativo sin ánimo de lucro. Los puntos clave son resúmenes; la referencia válida es siempre el texto publicado en el BOE o el BOJA.
