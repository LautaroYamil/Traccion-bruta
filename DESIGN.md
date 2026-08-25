# DESIGN.md — Tracción Bruta

Fuente de verdad visual del proyecto. Cualquier componente nuevo debe poder justificarse contra este documento.

## 1. Concepto

Barro + 4x4 + camionetas + fuerza + motores + tierra + aventura + comunidad.

Rústico pero profesional. Oscuro. Agresivo sin caer en cliché. Cinematográfico. Con textura y movimiento. Pensado primero para celular.

**No es:** una landing SaaS, glassmorphism, gradientes violeta/azul de IA, cards redondeadas por todos lados, iconos decorativos sin función, apariencia de template.

Referencia de tono: un cartel de carrera pintado a mano, producido con cuidado editorial — no un flyer de Canva, no un dashboard.

## 2. Paleta

| Uso | Color | Hex |
|---|---|---|
| Fondo base | Negro carbón | `#0E0D0C` |
| Fondo secundario / secciones | Barro oscuro | `#241A12` |
| Superficie / borde | Gris acero | `#4A4A46` |
| Superficie clara | Gris acero claro | `#7A7A73` |
| Texto secundario / muted | Beige arena | `#C9B79C` |
| Texto principal sobre oscuro | Blanco hueso | `#EDE6D6` |
| Acento primario (CTA, highlights) | Naranja oxidado | `#C1521C` |
| Acento secundario (usar con moderación) | Rojo tierra | `#7A2E1B` |

Reglas de uso:
- El fondo es oscuro por defecto en todo el sitio (no hay modo claro).
- El acento (`#C1521C`) se reserva para CTAs, números de categoría/competición, y detalles puntuales — no para grandes superficies. Regla práctica: si el acento ocupa más del ~10% de una sección, es demasiado.
- El contraste texto/fondo se valida siempre contra AA (blanco hueso sobre carbón cumple sobrado; beige arena sobre barro oscuro hay que testearlo caso a caso).
- Las texturas (grano, barro, tierra) se aplican como overlays sutiles (`mix-blend-mode`, opacidad baja), nunca como fondo saturado que compita con el contenido.

## 3. Tipografía

- **Titulares (display):** `Archivo Black` (Google Fonts, gratuita, self-hosted vía `@fontsource/archivo-black`). Se descartó `Anton` en la implementación: su glyph para vocales acentuadas (`Ó`, `Á`, etc.) no renderiza en varios navegadores, y el sitio es en español con acentos en el propio nombre ("TRACCIÓN"). Uso en mayúsculas, tracking ajustado, líneas cortas y compactas ("TRACCIÓN / BRUTA" en dos líneas contundentes).
- **Cuerpo / UI:** sans-serif muy legible — ej. `Work Sans` o `Inter`. Pesos 400/500/600 solamente.
- **Números de categoría/competición:** puede usarse la misma display en tamaño reducido, estilo "número de dorsal".
- Jerarquía tipográfica limitada: H1 (hero), H2 (título de sección), body, caption/label. Evitar más de 4 tamaños de texto distintos en una misma vista.
- `font-display: swap` siempre; subset de caracteres latino+ñ+tildes para reducir peso.

## 4. Elementos visuales / motivos

Usar con criterio, no todos a la vez, y nunca como decoración sin función:

- Huellas de neumático → como divisores de sección o elemento de transición, muy sutiles.
- Barro/tierra/polvo → overlays y texturas de fondo en secciones oscuras.
- Líneas topográficas / coordenadas → sección de ubicación/circuito.
- Metal, placas, cinta de carrera → badges de categoría, etiquetas de estado.
- Números de competición → identificadores visuales de categorías o del propio evento.
- Texturas desgastadas → bordes de imágenes, separadores, no en botones (los CTA deben leerse limpios y accesibles).

Formas: preferir cortes angulares/diagonales y esquinas rectas o achaflanadas sobre el `border-radius` genérico. Layout asimétrico por sobre grillas de cards parejas.

## 5. Ritmo editorial (no "Hero → Card → Card → Card → Footer")

Alternar en cada sección el tipo de composición:
- Foto full-bleed sin texto encima (respiro visual).
- Bloque compacto de texto sobre fondo sólido.
- Composición asimétrica (imagen + texto desalineados, no centrados).
- Datos funcionales (cronograma, quick facts) con tratamiento tabular/list pero estilizado, no cards genéricas.

## 6. Hero

- Foto o video cinematográfico de una camioneta atravesando barro, salpicando.
- Jerarquía: `TRACCIÓN BRUTA` (display, grande) → `ENCUENTRO OFF-ROAD` (subtítulo) → fecha → localidad → CTA primario `INSCRIBIRME` → CTA secundario `VER EL EVENTO` (scroll a la sección de experiencia).
- Indicador chico opcional: `4X4 · BARRO · AVENTURA`.
- Video: poster estático de alta calidad como LCP, video se carga después (o solo en desktop/conexión buena), peso objetivo < 5MB si se usa, con `preload="none"` y autoplay muted loop solo tras interacción o `IntersectionObserver`.
- Animación: entrada sutil de tipografía, leve parallax de la imagen de fondo, alguna partícula/huella con movimiento ambiental discreto. Nada que bloquee o retrase el scroll.

## 7. Mobile (prioridad)

- Sin navbar tradicional: logo chico fijo + botón de menú (ícono), o nav oculta hasta que se necesita.
- CTA inferior *sticky* `INSCRIBIRME` que aparece después de pasar el hero (no desde el segundo 0, para no tapar el hero).
- Objetivos táctiles grandes, una columna, secciones con alto contraste para lectura al sol/exterior.
- Galería con scroll horizontal/swipe en vez de grid apretado.
- Formulario en una sola pantalla por campo relevante o agrupado en 2 pasos como máximo (datos personales / datos del vehículo), con barra de progreso simple.

## 8. Desktop

- Hero mínimo 100vh, composición más amplia y cinematográfica.
- Grillas asimétricas (no 3 columnas parejas todo el sitio).
- Hover states sutiles en galería/sponsors (leve zoom o cambio de overlay, sin bounce ni sombras exageradas).
- Nav horizontal superior, se vuelve sticky/compacta al hacer scroll.

## 9. Componentes — principios generales

- Botón primario: alto contraste, forma angular o levemente achaflanada, siempre con estado `:hover`, `:focus-visible` y `:disabled`/loading explícitos.
- Badges de categoría: tratamiento tipo "placa" o "dorsal", no pill de SaaS.
- FAQ: acordeón simple, sin iconografía genérica de "+"/chevron default — usar algo acorde a la identidad (ej. trazo tipo tiza/marcador).
- Formularios: labels siempre visibles (no solo placeholder), estados de error inline claros, botón de envío con loading state explícito y bloqueado ante doble click.

## 10. Performance como restricción de diseño

- Ninguna decisión visual puede depender de un asset > 300KB sin lazy loading.
- Imágenes en WebP/AVIF con `srcset` responsive vía `astro:assets`.
- Animaciones con CSS/`transform`+`opacity` primero; librería de animación (ej. GSAP) solo si es imprescindible para el hero, cargada de forma diferida.
- Presupuesto orientativo: LCP < 2.5s en 4G, CLS ~0, JS de terceros mínimo indispensable (sin analytics pesados, sin fuentes de íconos completas si se puede usar SVG inline puntual).

## 11. Qué evitar siempre

- Gradientes violeta/azul, sombras difusas tipo "AI slop".
- Glassmorphism como recurso por defecto.
- Iconos de librería genérica puestos sin necesidad funcional.
- Cards redondeadas repetidas como único lenguaje de contención.
- Texto enorme ocupando media pantalla sin una razón de composición.
