# Tracción Bruta

Sitio web del encuentro off-road Tracción Bruta (Comandante Andresito, Misiones — 6, 7 y 8 de noviembre de 2026).

Ver [PROJECT.md](PROJECT.md) (qué es, alcance, decisiones técnicas) y [DESIGN.md](DESIGN.md) (dirección visual, paleta, tipografías) antes de tocar código.

## Comandos

| Comando | Acción |
| --- | --- |
| `npm install` | Instala dependencias |
| `npm run dev` | Servidor de desarrollo en `localhost:4321` |
| `npm run build` | Build de producción a `./dist/` |
| `npm run preview` | Sirve el build de producción localmente |
| `npx astro check` | Chequeo de tipos |

## Configuración del evento

Toda la información variable del evento (fecha, lugar, WhatsApp, precio, categorías, cronograma, sponsors, FAQ, endpoint de Apps Script) vive en un único archivo: [`src/config/event.ts`](src/config/event.ts). No hardcodear estos valores en los componentes.

Los bloques marcados con `isDemo` / `isPlaceholder` son contenido de ejemplo — no son datos reales del evento. El formulario de inscripción corre en modo demo mientras `appsScript.endpointUrl` y `whatsapp.number` estén en `null`.

## Conectar Google Sheets (inscripciones)

El formulario corre en modo demo hasta que se configure el backend real. Guía paso a paso en [`apps-script/README.md`](apps-script/README.md).

## Assets

Las imágenes de `src/assets/images/` son temporales (de Unsplash, no del evento real). Están documentadas en [`src/assets/images/ATTRIBUTIONS.md`](src/assets/images/ATTRIBUTIONS.md) y deben reemplazarse por fotografía/video oficiales.
