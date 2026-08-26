# PROJECT.md — Tracción Bruta

## Qué es

Tracción Bruta es el sitio web de un encuentro/evento off-road de camionetas y 4x4 en Misiones, Argentina: barro, tierra, aventura y comunidad. El sitio es la puerta de entrada principal para gente que llega desde Instagram o WhatsApp, con el objetivo central de lograr inscripciones al evento.

Filosofía del proyecto: **hacer una web pequeña técnicamente, pero enorme visualmente.**

## Datos confirmados del evento

- **Nombre:** Tracción Bruta
- **Evento:** Encuentro Off-Road
- **Fecha:** 6, 7 y 8 de noviembre de 2026
- **Lugar:** Comandante Andresito, Misiones, Argentina — predio: **Trompódromo** (coordenadas: -25.7137919, -54.0694214)
- **WhatsApp:** número real del organizador cargado
- **Instagram:** [@traccion_bruta_ms](https://www.instagram.com/traccion_bruta_ms)
- **Logo:** oficial, provisto por el organizador (`src/assets/brand/logo.png`, se le quitó el fondo blanco)
- **Foto y video del Hero/bloque visual:** reales, provistos por el organizador
- **Inscripción:** $50.000 ARS (precio real, ya no demo)

Todavía no están confirmados: sponsors (por ahora no se agregan — el organizador dijo que lo retoman en ~un mes), categorías, cronograma, dirección exacta/indicaciones de acceso, reglamento, Facebook, y más fotografía/video oficial. Mientras tanto, el sitio usa **contenido demo** claramente marcado donde corresponde — ver "Contenido demo" más abajo.

## Objetivos

1. Comunicar en segundos qué es el evento y transmitir su identidad (rústica, oscura, cinematográfica, off-road) — no una landing genérica.
2. Facilitar la inscripción al máximo, especialmente desde mobile.
3. Servir como pieza de referencia compartible (WhatsApp/Instagram) con buena preview (OG image).
4. Mantener infraestructura y mantenimiento mínimos: sin base de datos, sin backend propio, sin pasarela de pago propia.

## Alcance actual (MVP)

- Sitio de una sola página (con anclas) mobile-first, desplegado en Cloudflare Pages.
- Hero cinematográfico + secciones editoriales (qué es, datos rápidos, experiencia, video del trompódromo, ubicación, hospedajes, FAQ, inscripción).
- **Categorías, Cronograma, Galería y Sponsors NO se muestran** (decisión del organizador: no hacen falta por ahora — Sponsors en particular podría retomarse en ~un mes). Los componentes (`Categories.astro`, `Schedule.astro`, `Gallery.astro`, `Sponsors.astro`) y los datos demo en `event.ts` siguen existiendo pero no están importados en `index.astro` — se pueden retomar sin reconstruir nada. El campo "Categoría" del formulario de inscripción dejó de ser un select con opciones fijas y pasó a ser texto libre.
- **No es una carrera.** El evento es entrar al Trompódromo a girar y patinar en el barro — no hay circuitos ni categorías de competencia. Los textos del sitio (Manifesto, Experiencia) están escritos en base a esto; evitar reintroducir lenguaje de "carrera"/"circuitos" en contenido nuevo salvo que el organizador confirme que cambió.
- Formulario de inscripción que escribe en Google Sheets vía Google Apps Script (endpoint HTTP), y luego abre WhatsApp con mensaje prearmado.
- Toda la información variable del evento (fecha, lugar, WhatsApp, categorías, cronograma, sponsors, textos) centralizada en un único archivo de configuración.
- SEO básico (title, description, OG, Twitter cards, sitemap, robots, JSON-LD de tipo Event) y performance cuidada (imágenes responsive WebP/AVIF, lazy loading, sin video pesado en el hero).

## Explícitamente fuera de alcance (por ahora)

- Base de datos tradicional (Supabase, Postgres, etc.).
- Pasarela de pago (Mercado Pago u otra) — el pago se coordina por fuera (WhatsApp/efectivo/transferencia) y se registra manualmente en la planilla.
- Dashboard de administración — Google Sheets administrado a mano alcanza para ~150 inscriptos.
- Multi-idioma.
- Autenticación de usuarios / cuentas.
- Multi-página o CMS — se evalúa más adelante si el evento se repite en ediciones anuales.
- Diseño de un logo/identidad de marca completa desde cero (se puede necesitar como insumo externo — ver PROJECT.md § Assets pendientes).

## Inscripción — funcionamiento

Flujo: **Web → Formulario → Google Sheets (vía Apps Script) → WhatsApp.**

1. El usuario completa el formulario en la página, en dos pasos (datos personales / vehículo): nombre, apellido, DNI, WhatsApp, localidad, marca (desplegable con marcas comunes + "Otra"), modelo, patente (opcional). También tilda dos checkboxes obligatorios: consentimiento de datos y un deslinde de responsabilidad (`eventConfig.form.liabilityWaiver`) sobre riesgos propios de la actividad off road.
2. El formulario incluye un honeypot anti-spam y validación en el cliente (por paso, con mensajes inline).
3. Al enviar, el frontend hace `POST` al Web App de Apps Script.
4. Apps Script valida y sanea los datos server-side, genera un ID incremental (`TB-001`, `TB-002`, ...), agrega la fila a la planilla con pago `Pendiente`, y devuelve `{ ok: true, id }`.
5. Solo si la respuesta es exitosa, el frontend arma el mensaje de WhatsApp con los datos de la inscripción y abre `wa.me/<numero>?text=...`.
6. Si Apps Script falla, se muestra un estado de error claro y **no** se abre WhatsApp — no queremos confirmar algo que no quedó registrado.
7. El organizador administra manualmente el pago (`Pendiente`/`Pago`) directamente en la planilla — es la única columna de seguimiento, no hay una columna de "Estado" separada.

**Estado actual: conectado y probado en vivo.** `eventConfig.appsScript.endpointUrl` apunta al Web App real (todavía la versión de prueba de `Code.gs`, con un modo debug activado — ver nota abajo) y `eventConfig.whatsapp.number` tiene el número real del organizador. El flujo se probó de punta a punta: el formulario escribe filas reales en la planilla y abre WhatsApp con el mensaje de confirmación. Guía de setup del lado de Google en [`apps-script/README.md`](apps-script/README.md) (el código del endpoint está en `apps-script/Code.gs`).

**Pendiente antes de ir a producción:** en `Code.gs`, el `catch` de `doPost` devuelve el mensaje de error real (`debug: String(err)`) en vez de `'internal_error'`, para poder diagnosticar durante las pruebas. Hay que revertir eso (dejarlo genérico) y redesplegar como "Nueva versión" antes de publicar el sitio, para no exponer detalles internos en el endpoint público.

## Deploy

**Live de prueba:** https://traccion-bruta.pages.dev (Cloudflare Pages, proyecto `traccion-bruta`). Conectado a la planilla/Apps Script de prueba existente — a propósito, para poder probar el flujo real de inscripción end-to-end antes de tener la planilla definitiva.

Para volver a deployar después de hacer cambios: `npm run deploy` (hace build y sube `dist/` con Wrangler). Cada corrida genera una URL de deployment única además de actualizar la URL de producción de arriba.

## Decisiones técnicas

- **Framework:** Astro (arquitectura de islas) — sitio mayormente estático, con el formulario como único componente interactivo. Elegido por rendimiento por defecto, cero JS innecesario, y buen soporte de imágenes optimizadas (`astro:assets`).
- **Hosting:** Cloudflare Pages (deploy directo con Wrangler, sin conectar GitHub todavía).
- **Backend de inscripción:** Google Apps Script como Web App (`doPost`), sin servidor propio.
- **Almacenamiento:** Google Sheets.
- **Confirmación:** WhatsApp (`wa.me` con mensaje generado dinámicamente), número centralizado en configuración.
- **Sin frameworks de UI pesados** (no Next.js, no Tailwind) — CSS propio con custom properties como tokens (`src/styles/global.css`), estilos scoped por componente Astro.
- **Sin gestor de estado ni backend adicional** — no hace falta para este alcance.
- **Tipografías:** `Archivo Black` (títulos) + `Work Sans` (cuerpo), self-hosted vía `@fontsource`. Se descartó `Anton` (propuesta original en DESIGN.md) porque no renderiza vocales acentuadas en varios navegadores — inaceptable para un sitio en español. Ver DESIGN.md.
- **SEO:** `@astrojs/sitemap` para el sitemap; JSON-LD `Event`, Open Graph y Twitter cards armados desde `eventConfig` en `src/layouts/Layout.astro`.

Ver [DESIGN.md](DESIGN.md) para la dirección visual, paleta, tipografías y comportamiento de UI.

## Contenido demo (Fase 2)

Todavía no hay sponsors, categorías ni cronograma confirmados. `src/config/event.ts` incluye contenido de ejemplo para esas secciones (no renderizadas por ahora), cada uno marcado con una bandera `isDemo`:

- **Sponsor principal demo:** Norte 4x4. Sponsors/colaboradores secundarios también ficticios — sección no renderizada por ahora.
- **Categorías demo:** 4x4 Estándar, 4x4 Preparada, Camionetas, Exhibición — sección no renderizada por ahora.
- **Cronograma demo:** horarios de ejemplo para los tres días — sección no renderizada por ahora.
- **FAQ:** ya no tiene contenido demo — las 5 preguntas y respuestas son reales y están confirmadas por el organizador.

Nada de esto está hardcodeado en los componentes — reemplazar estos valores en `event.ts` alcanza para actualizar todo el sitio.

## Hospedajes

`eventConfig.lodging.options` tiene 11 alojamientos (hoteles/cabañas/campings) de Comandante Andresito, cada uno con link directo a su WhatsApp. Los números salieron de una captura de una difusión turística local (no son sponsors ni acuerdo con Tracción Bruta, es solo información de utilidad) — **no verificados uno por uno**, en particular "San Sebastián de la Selva" tiene un formato de número atípico (código de área 11 con 7 dígitos en vez de 8). Si alguno da error al organizador o a un visitante, revisar/corregir ese contacto puntual en `event.ts`.

## Assets

- **Reales:** logo oficial (`src/assets/brand/logo.png`), foto del Hero (`src/assets/images/hero-oficial.jpg`, con un recorte específico para mobile en `hero-oficial-mobile.jpg`), y video real en el bloque visual grande (`public/videos/visual-block.mp4`, comprimido con ffmpeg a ~2,9MB; poster en `src/assets/images/visual-block-poster.jpg`). El video se carga recién cuando esa sección entra en el viewport (`IntersectionObserver`) y no reproduce si el visitante tiene `prefers-reduced-motion` activado.
- **Temporales (Unsplash, licencia libre):** el resto de las fotos de sección y galería, elegidas por afinidad temática (4x4, barro, off-road, camino subtropical) — **ninguna fue tomada en el evento real**. Documentadas con fuente y autor en `src/assets/images/ATTRIBUTIONS.md`. Reemplazar a medida que haya más fotografía y video oficial.

## Riesgos conocidos

Ver DESIGN.md y la propuesta de Fase 1 entregada en conversación — sección "Riesgos o cosas que estamos olvidando". Los más relevantes a resolver antes de avanzar: tratamiento de datos personales (DNI) y aviso de privacidad, confiabilidad de Apps Script como endpoint bajo cuenta personal, y comportamiento de `wa.me` en iOS Safari.

## Estado

**Fase 2 (primera implementación visual) completa** — sitio construido en Astro con las 12 secciones del brief, mobile-first, responsive (375/390/430/desktop verificado), sin overflow horizontal, sin violaciones de accesibilidad automatizadas (axe-core: 0 en home desktop, home mobile y 404), formulario de inscripción funcional en modo demo, build y typecheck (`astro check`) sin errores.

Pendiente para la siguiente fase: categorías, cronograma y sponsors reales (secciones ya construidas, listas para reactivar), reglamento (referenciado por el checkbox de deslinde de responsabilidad), dominio definitivo, la versión limpia de `Code.gs` (sacar el modo debug) redesplegada, y la página de política de privacidad ya que el formulario recolecta DNI.
