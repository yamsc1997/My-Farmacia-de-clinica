import { ClinicalService, Medication } from "./types";

export const CLINICAL_SERVICES: ClinicalService[] = [
  {
    id: "tension",
    name: "Control de Tensión Arterial y Cribado de Riesgo",
    description: "Evaluación monitorizada de presión sistólica, diastólica y ritmo cardíaco, con asesoría en hábitos cardiosaludables.",
    durationMinutes: 15,
    priceEur: 3.00,
    icon: "HeartPulse",
    preparationInstructions: "Evitar bebidas con cafeína (café, té), tabaco y ejercicio físico intenso en la hora previa a la medición. Acuda relajado con ropa holgada."
  },
  {
    id: "glucosa",
    name: "Cribado Glucémico y Hemoglobina Glicosilada",
    description: "Análisis capilar rápido mediante micro-punción ultra-precisa para evaluar y prevenir estados prediabéticos.",
    durationMinutes: 10,
    priceEur: 5.00,
    icon: "Droplets",
    preparationInstructions: "Es estrictamente necesario acudir con un ayuno de al menos 8 horas. Solo se permite la ingesta de agua pura antes del examen."
  },
  {
    id: "lipidos",
    name: "Perfil Lipídico Integral (Colesterol y Triglicéridos)",
    description: "Medición rápida de Colesterol Total, HDL, LDL y Triglicéridos en sangre capilar para valoración del riesgo cardiovascular.",
    durationMinutes: 15,
    priceEur: 12.00,
    icon: "Activity",
    preparationInstructions: "Requiere ayuno absoluto de 12 horas previas a la prueba. Evite comidas altamente grasas o consumo de alcohol en las últimas 24 horas."
  },
  {
    id: "spd",
    name: "Sistema Personalizado de Dosificación (SPD)",
    description: "Servicio de acondicionamiento profesional y seguro de sus medicamentos en pastilleros blisters sellados semanalmente.",
    durationMinutes: 30,
    priceEur: 0.00,
    icon: "CalendarRange",
    preparationInstructions: "Debe traer todas sus cajas de medicamentos originales vigentes y la hoja de tratamiento oficial actualizada del Servicio Canario de Salud."
  },
  {
    id: "interacciones",
    name: "Consulta Farmacoterapéutica (Interacciones y Seguridad)",
    description: "Análisis experto exhaustivo sobre posibles interacciones entre medicamentos prescritos, complejos vitamínicos y herboristería.",
    durationMinutes: 20,
    priceEur: 15.00,
    icon: "ClipboardCheck",
    preparationInstructions: "Prepare un listado exhaustivo (o traiga en una bolsa) todos los productos que consume habitualmente, incluidos tés, suplementos y cremas."
  }
];

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: "med-1",
    name: "Metformina 850mg",
    dosage: "1 comprimido",
    frequency: "Cada 12 horas",
    instructions: "Tomar con el desayuno y la cena para reducir efectos digestivos.",
    remainingRefills: 3,
    needsRenewal: false,
    reminderActive: true,
    timeOfDay: ["Mañana", "Noche"],
    category: "Diabetes"
  },
  {
    id: "med-2",
    name: "Atorvastatina 20mg",
    dosage: "1 comprimido",
    frequency: "Cada 24 horas",
    instructions: "Tomar preferentemente antes de acostarse para mayor efectividad.",
    remainingRefills: 2,
    needsRenewal: false,
    reminderActive: true,
    timeOfDay: ["Noche"],
    category: "Cardiovascular"
  },
  {
    id: "med-3",
    name: "Losartán Potásico 50mg",
    dosage: "1 comprimido",
    frequency: "Cada 24 horas",
    instructions: "Tomar por la mañana en ayunas o con el desayuno con abundante agua.",
    remainingRefills: 0,
    needsRenewal: true,
    reminderActive: true,
    timeOfDay: ["Mañana"],
    category: "Cardiovascular"
  },
  {
    id: "med-4",
    name: "Omeprazol 20mg",
    dosage: "1 cápsula",
    frequency: "Cada 24 horas",
    instructions: "Tomar de 15 a 30 minutos antes de ingerir el desayuno.",
    remainingRefills: 4,
    needsRenewal: false,
    reminderActive: false,
    timeOfDay: ["Mañana"],
    category: "Digestivo"
  }
];

export const HEALTH_TIPS = [
  {
    title: "Vigilancia de la Hipertensión en Vecindario",
    category: "Cardiovascular",
    summary: "El clima cálido de Gran Canaria puede potenciar discretamente la vasodilatación. Permanezca bien hidratado y registre su tensión 2 veces por semana.",
    content: "Monitorear su tensión regularmente previene eventos cerebrovasculares. Reduzca la sal de mesa y asista a nuestro cribado mensual."
  },
  {
    title: "Preparación de Medicamentos en Verano",
    category: "Conservación",
    summary: "Muchos fármacos degradan su principio activo si superan los 25°C de temperatura ambiente.",
    content: "Guarde sus medicamentos en un lugar seco y fresco, nunca en la cocina o el baño. No rompa los blisters de aluminio hasta el momento exacto de su uso."
  },
  {
    title: "Cumplimiento Terapéutico en Diabetes",
    category: "Diabetes",
    summary: "Los descuidos en las tomas de Metformina suelen provocar picos de glucosa post-prandial desequilibrantes.",
    content: "Use nuestro Planificador de Alertas Digitales y solicite el servicio de SPD (Sistemas de Dosificación) si tiene dificultad para coordinar varias tomas."
  }
];
