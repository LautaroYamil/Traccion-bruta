// Fuente única de configuración del evento.
// Todo texto/variable que pueda cambiar (fecha, lugar, WhatsApp, categorías,
// cronograma, sponsors, precio, redes) vive acá. Ningún componente debe
// hardcodear estos valores — ver PROJECT.md y DESIGN.md.
//
// Los bloques marcados con `isDemo: true` son contenido de ejemplo para
// probar composición visual (Fase 2). NO son datos reales del evento y
// deben reemplazarse antes de producción.

export interface Category {
  id: string;
  label: string;
  description: string;
  isDemo: boolean;
}

export interface ScheduleItem {
  time: string;
  title: string;
  description?: string;
}

export interface ScheduleDay {
  date: string;
  label: string;
  items: ScheduleItem[];
}

export interface Sponsor {
  name: string;
  tier: "principal" | "sponsor" | "colaborador";
  isDemo: boolean;
  url?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  isPlaceholder: boolean;
}

export const eventConfig = {
  brand: {
    name: "Tracción Bruta",
    tagline: "Encuentro Off-Road",
    shortIndicator: "4X4 · BARRO · AVENTURA",
  },

  date: {
    // Dato real confirmado.
    display: "6, 7 y 8 de noviembre de 2026",
    displayShort: "06–08 NOV 2026",
    dayRange: "6, 7 y 8",
    monthYear: "Noviembre · 2026",
    startISO: "2026-11-06",
    endISO: "2026-11-08",
  },

  location: {
    // Datos reales confirmados.
    town: "Comandante Andresito",
    province: "Misiones",
    country: "Argentina",
    displayShort: "Comandante Andresito · Misiones",
    venueName: "Trompódromo" as string | null,
    address: null as string | null, // [DIRECCIÓN EXACTA / CÓMO LLEGAR] — pendiente
    coordinates: { lat: -25.7137919, lng: -54.0694214 } as { lat: number; lng: number } | null,
    mapsUrl: "https://maps.app.goo.gl/gJuVoVypzxs3U9Hs9" as string | null,
  },

  // Número real del organizador (reemplaza al de prueba).
  // El mensaje de WhatsApp se arma en RegistrationForm.astro (buildWhatsappMessage).
  whatsapp: {
    number: "5493757654612" as string | null, // formato internacional: 54 + 9 + código de área + número, sin 0 ni 15 ni "+"
  },

  // Backend de inscripción (Google Apps Script Web App). Sin configurar,
  // el formulario corre en modo mock/demo — ver src/scripts/registration-form.ts.
  // TODO: es la versión de PRUEBA del script (con debug activado en Code.gs).
  // Reemplazar por la URL definitiva cuando se redespliegue la versión limpia.
  appsScript: {
    endpointUrl:
      "https://script.google.com/macros/s/AKfycbyvUSmSOo9qh5Kb5Ye3VBUrzTj81sAjKkBq2vsyQVjVRDGvkdEIRLpjzoNPbEcBNJnSrw/exec" as string | null,
  },

  price: {
    // Dato real confirmado.
    amount: 50000,
    currency: "ARS",
    display: "$50.000 ARS",
    isDemo: false,
  },

  social: {
    instagram: "https://www.instagram.com/traccion_bruta_ms" as string | null,
    facebook: null as string | null,
  },

  // Sección "Hospedajes": listado de alojamientos en Comandante Andresito
  // (hoteles, cabañas y campings), cada uno con link directo a su WhatsApp.
  // Datos de contacto públicos, recopilados de difusión turística local de
  // la zona — no son sponsors ni acuerdos de Tracción Bruta, es información
  // de utilidad para quien viene de afuera.
  lodging: {
    whatsappMessage:
      "Hola, quiero consultar por opciones de alojamiento cerca de Tracción Bruta.",
    options: [
      { name: "Cabaña Los Palmitos", whatsapp: "5493757436352" },
      { name: "Hospedaje New Facha", whatsapp: "5493757405930" },
      { name: "Cabañas del Parque", whatsapp: "5493757676896" },
      { name: "Hospedaje Itatí", whatsapp: "5493757671337" },
      { name: "Hospedaje Brisa del Norte", whatsapp: "5493757625128" },
      { name: "San Sebastián de la Selva", whatsapp: "549115990221" },
      { name: "Surucuá", whatsapp: "5493757371046" },
      { name: "Hospedaje Tierra Verde", whatsapp: "5493757505051" },
      { name: "Hospedaje Los Robles", whatsapp: "5493764659712" },
      { name: "Yacutinga Lodge", whatsapp: "5493757678177" },
      { name: "Cabañas Ivytú", whatsapp: "5493757454400" },
    ],
  },

  form: {
    // Dato real confirmado: el evento sí pide DNI.
    collectDni: true,
    // Marcas comunes para el desplegable de "Marca" — evita que cada uno
    // escriba el nombre distinto (mayúsculas, espacios, etc.) en la planilla.
    // Si no está la marca del vehículo, queda la opción "Otra" con texto libre.
    vehicleBrands: [
      "Toyota",
      "Ford",
      "Volkswagen",
      "Chevrolet",
      "Nissan",
      "Jeep",
      "Mitsubishi",
      "RAM",
      "Fiat",
      "Renault",
    ],
    // Modelos comunes por marca — el formulario arma el desplegable de
    // "Modelo" según la marca elegida, con "Otro" como salida de texto libre
    // si el modelo no está en la lista. Si la marca no está acá (se eligió
    // "Otra" en el campo anterior), el Modelo pasa directo a texto libre.
    vehicleModelsByBrand: {
      Toyota: ["Hilux", "SW4", "Land Cruiser", "RAV4", "Corolla Cross"],
      Ford: ["Ranger", "Bronco", "EcoSport", "Territory", "F-100"],
      Volkswagen: ["Amarok", "Taos", "T-Cross", "Tiguan Allspace"],
      Chevrolet: ["S10", "Trailblazer", "Tracker", "Captiva"],
      Nissan: ["Frontier", "X-Trail", "Kicks", "Terrano"],
      Jeep: ["Renegade", "Compass", "Wrangler", "Commander"],
      Mitsubishi: ["L200", "Outlander", "ASX", "Montero"],
      RAM: ["1500", "2500", "700", "Rampage"],
      Fiat: ["Toro", "Strada", "Pulse", "Fastback"],
      Renault: ["Duster", "Oroch", "Alaskan"],
    } as Record<string, string[]>,
    // Checkbox de deslinde de responsabilidad, separado del de datos personales.
    liabilityWaiver:
      "He leído y acepto las condiciones de participación y asumo los riesgos propios de la actividad off road. La organización Tracción Bruta no se responsabiliza por daños, pérdidas o perjuicios ocasionados a vehículos, personas o bienes durante el evento, en los términos establecidos en el reglamento del evento.",
  },

  // No se muestra en el sitio por ahora (Categories.astro no se renderiza).
  // Se deja cargado por si se retoma más adelante.
  categories: [
    {
      id: "4x4-standard",
      label: "4x4 Estándar",
      description: "Vehículos 4x4 de fábrica, sin modificaciones mayores.",
      isDemo: true,
    },
    {
      id: "4x4-preparada",
      label: "4x4 Preparada",
      description: "Vehículos con modificaciones off-road: suspensión, tracción, neumáticos.",
      isDemo: true,
    },
    {
      id: "camionetas",
      label: "Camionetas",
      description: "Pick-ups en configuración de calle o semi-preparadas.",
      isDemo: true,
    },
    {
      id: "exhibicion",
      label: "Exhibición",
      description: "Vehículos especiales fuera de competencia, solo para mostrar.",
      isDemo: true,
    },
  ] satisfies Category[],

  // No se muestra en el sitio por ahora (Schedule.astro no se renderiza).
  // Se deja cargado por si se retoma más adelante.
  schedule: [
    {
      date: "2026-11-06",
      label: "Viernes 6",
      items: [
        { time: "14:00", title: "Acreditación y recepción de vehículos" },
        { time: "18:00", title: "Apertura oficial" },
        { time: "20:00", title: "Encuentro y música" },
      ],
    },
    {
      date: "2026-11-07",
      label: "Sábado 7",
      items: [
        { time: "08:00", title: "Acreditación" },
        { time: "09:00", title: "Largada — circuitos por categoría" },
        { time: "13:00", title: "Almuerzo y stands" },
        { time: "15:00", title: "Desafíos de barro" },
        { time: "20:00", title: "Cierre de jornada y música en vivo" },
      ],
    },
    {
      date: "2026-11-08",
      label: "Domingo 8",
      items: [
        { time: "09:00", title: "Exhibición final" },
        { time: "12:00", title: "Premiación" },
        { time: "13:00", title: "Cierre del encuentro" },
      ],
    },
  ] as ScheduleDay[],
  scheduleIsDemo: true,

  sponsors: [
    { name: "Norte 4x4", tier: "principal", isDemo: true },
    { name: "Taller Andresito", tier: "sponsor", isDemo: true },
    { name: "Repuestos Tierra Colorada", tier: "sponsor", isDemo: true },
    { name: "Yerba Selva", tier: "colaborador", isDemo: true },
    { name: "Neumáticos Litoral", tier: "colaborador", isDemo: true },
  ] satisfies Sponsor[],

  faq: [
    {
      question: "¿Quién puede participar?",
      answer: "Cualquier persona con su vehículo 4x4 o camioneta. Todos pueden participar.",
      isPlaceholder: false,
    },
    {
      question: "¿Dónde se realiza?",
      answer: "En el Trompódromo, Comandante Andresito, Misiones.",
      isPlaceholder: false,
    },
    {
      question: "¿Puedo ir como espectador?",
      answer: "Sí, el evento está abierto a espectadores.",
      isPlaceholder: false,
    },
    {
      question: "¿Cómo confirmo mi inscripción?",
      answer:
        "Completando el formulario de esta página. Vas a recibir un número de inscripción y se abrirá un mensaje de WhatsApp para confirmar con la organización.",
      isPlaceholder: false,
    },
    {
      question: "¿Cómo se realiza el pago?",
      answer: "Por transferencia o en efectivo.",
      isPlaceholder: false,
    },
    {
      question: "¿Qué pasa si mi vehículo u otra persona sufre un daño durante el evento?",
      answer:
        "Participás asumiendo los riesgos propios de la actividad off road. La organización Tracción Bruta no se responsabiliza por daños, pérdidas o perjuicios ocasionados a vehículos, personas o bienes durante el evento, en los términos establecidos en el reglamento del evento.",
      isPlaceholder: false,
    },
  ] satisfies FaqItem[],

  seo: {
    title: "Tracción Bruta — Encuentro Off-Road en Comandante Andresito, Misiones",
    description:
      "Tracción Bruta: encuentro off-road de camionetas y 4x4 en Comandante Andresito, Misiones. 6, 7 y 8 de noviembre de 2026. Barro, tierra y aventura.",
    // Dominio todavía no definido — placeholder claramente identificado.
    // Reemplazar junto con astro.config.mjs → `site` cuando se defina el dominio final.
    siteUrl: "https://traccionbruta.example",
    ogImage: "/og-image.jpg",
  },
};

export type EventConfig = typeof eventConfig;
