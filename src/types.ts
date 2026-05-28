export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  remainingRefills: number;
  needsRenewal: boolean;
  reminderActive: boolean;
  timeOfDay: ("Mañana" | "Mediodía" | "Tarde" | "Noche")[];
  category: "Cardiovascular" | "Diabetes" | "Digestivo" | "Analgesia" | "Respiratorio" | "Otros";
}

export interface Appointment {
  id: string;
  serviceId: string;
  serviceName: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  status: "pendiente" | "confirmada" | "cancelada";
  notes?: string;
  createdAt: string;
}

export interface RenewalOrder {
  id: string;
  medications: { name: string; quantity: number }[];
  patientName: string;
  patientDni: string;
  prescriptionImage?: string; // Simulated uploaded image base64 or placeholder
  notes?: string;
  status: "pendiente" | "procesando" | "listo_para_recoger";
  pickupDate: string;
  createdAt: string;
}

export interface ClinicalService {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceEur: number;
  icon: string;
  preparationInstructions: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}
