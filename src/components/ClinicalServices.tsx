import React, { useState } from "react";
import { 
  HeartPulse, 
  Droplets, 
  Activity, 
  CalendarRange, 
  ClipboardCheck,
  Calendar, 
  Clock, 
  Euro, 
  User, 
  Phone, 
  Mail, 
  AlertCircle, 
  CheckCircle,
  FileText
} from "lucide-react";
import { CLINICAL_SERVICES } from "../data";
import { Appointment, ClinicalService } from "../types";

interface ClinicalServicesProps {
  onAddAppointment: (appointment: Appointment) => void;
}

export default function ClinicalServices({ onAddAppointment }: ClinicalServicesProps) {
  const [selectedService, setSelectedService] = useState<ClinicalService | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [appDate, setAppDate] = useState("");
  const [appTime, setAppTime] = useState("");
  const [notes, setNotes] = useState("");
  const [successBooking, setSuccessBooking] = useState<Appointment | null>(null);

  // Helper icons
  const getIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case "HeartPulse": return <HeartPulse className={className} size={24} />;
      case "Droplets": return <Droplets className={className} size={24} />;
      case "Activity": return <Activity className={className} size={24} />;
      case "CalendarRange": return <CalendarRange className={className} size={24} />;
      case "ClipboardCheck": return <ClipboardCheck className={className} size={24} />;
      default: return <ClipboardCheck className={className} size={24} />;
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !patientName.trim() || !patientPhone.trim() || !appDate || !appTime) {
      alert("Por favor rellene todos los campos obligatorios.");
      return;
    }

    const appointment: Appointment = {
      id: "app-" + Date.now(),
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      patientName,
      patientPhone,
      patientEmail,
      appointmentDate: appDate,
      appointmentTime: appTime,
      status: "pendiente",
      notes: notes,
      createdAt: new Date().toISOString()
    };

    onAddAppointment(appointment);
    setSuccessBooking(appointment);
    
    // Reset Form fields
    setPatientName("");
    setPatientPhone("");
    setPatientEmail("");
    setAppDate("");
    setAppTime("");
    setNotes("");
  };

  return (
    <div className="space-y-8" id="services-view-root">
      <div>
        <h2 className="text-2xl font-black text-gray-950 flex items-center gap-2">
          <CalendarRange className="text-emerald-600" size={26} />
          Servicios de Cribado y Atención Clínica
        </h2>
        <p className="text-gray-500 text-xs mt-1">
          Nuestra farmacia física dispone de gabinetes privados homologados para el análisis inmediato de tus constantes biomecánicas y control del riesgo cardiovascular en Vecindario.
        </p>
      </div>

      {successBooking ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 text-center space-y-4 max-w-xl mx-auto" id="booking-success-card">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-emerald-950">¡Cita Solicitada con Éxito!</h3>
            <p className="text-emerald-800 text-xs">
              Hemos registrado su solicitud en nuestro sistema farmacéutico. El equipo técnico de Vecindario validará su agenda de inmediato.
            </p>
          </div>

          <div className="bg-white border border-emerald-100 rounded-xl p-4 text-left space-y-2 text-xs text-gray-700 font-sans">
            <p className="border-b border-gray-100 pb-1.5"><strong className="text-gray-900">Servicio:</strong> {successBooking.serviceName}</p>
            <p className="border-b border-gray-100 pb-1.5"><strong className="text-gray-900">Paciente:</strong> {successBooking.patientName}</p>
            <p className="border-b border-gray-100 pb-1.5"><strong className="text-gray-900">Fecha y Hora:</strong> {successBooking.appointmentDate} a las {successBooking.appointmentTime}</p>
            <p className="italic text-gray-500"><strong className="text-gray-900 not-italic">Instrucciones de preparación:</strong> {CLINICAL_SERVICES.find(s => s.id === successBooking.serviceId)?.preparationInstructions}</p>
          </div>

          <div className="pt-2">
            <button 
              onClick={() => {
                setSuccessBooking(null);
                setSelectedService(null);
              }}
              className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-semibold text-xs transition duration-150 cursor-pointer"
            >
              Ver Otros Cribados
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Services Catalog (size 2) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">Seleccione el servicio que desea reservar</h3>
            
            <div className="space-y-4" id="services-cards-list">
              {CLINICAL_SERVICES.map((service) => {
                const isSelected = selectedService?.id === service.id;
                return (
                  <div 
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setSuccessBooking(null);
                    }}
                    className={`p-5 rounded-2xl border transition duration-150 cursor-pointer flex flex-col md:flex-row gap-4 justify-between items-start md:items-center ${isSelected ? "border-emerald-600 bg-emerald-50/20 ring-2 ring-emerald-500/20" : "border-gray-200 hover:border-gray-300 bg-white"}`}
                  >
                    <div className="flex gap-4 items-start">
                      <div className={`p-3 rounded-xl shrink-0 ${isSelected ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-800"}`}>
                        {getIcon(service.icon, isSelected ? "text-white" : "text-emerald-700")}
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-sm text-gray-950 font-sans leading-tight">{service.name}</h4>
                        <p className="text-gray-500 text-xs leading-relaxed max-w-lg">{service.description}</p>
                        
                        {/* Preparation warnings */}
                        <div className="pt-2 flex items-start gap-1.5 text-[11px] text-emerald-800">
                          <FileText size={13} className="shrink-0 mt-0.5 text-emerald-600" />
                          <span><strong className="text-emerald-950">Preparación requerida:</strong> {service.preparationInstructions}</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:text-right shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t border-gray-100 md:border-0 flex md:flex-col justify-between items-center md:items-end">
                      <div className="text-xs text-gray-500">
                        Duración: <strong className="text-gray-900">{service.durationMinutes} min</strong>
                      </div>
                      <div className="text-base font-black text-emerald-800 font-mono mt-0.5">
                        {service.priceEur === 0 ? "Gratuito" : `${service.priceEur.toFixed(2)}€`}
                      </div>
                      <span className={`px-3 py-1 text-[11px] font-bold rounded-lg transition mt-2 hidden md:inline-block ${isSelected ? "bg-emerald-700 text-white" : "bg-gray-100 text-gray-700"}`}>
                        {isSelected ? "Seleccionado" : "Elegir"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Booking Form (size 1) */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">Formulario del Paciente</h3>

            {selectedService ? (
              <form 
                onSubmit={handleBookingSubmit} 
                className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-sm"
                id="booking-form-element"
              >
                <div className="p-3 bg-emerald-50 text-emerald-900 rounded-xl space-y-1 border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Servicio Seleccionado</span>
                  <span className="font-bold text-xs font-sans leading-tight block">{selectedService.name}</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Nombre Completo *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-gray-400" size={14} />
                      <input 
                        type="text" 
                        required 
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Ej. Mariama Kujabi" 
                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Teléfono Canario de Contacto *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-gray-400" size={14} />
                      <input 
                        type="tel" 
                        required 
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        placeholder="Ej. +34 600 000 000" 
                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Correo Electrónico (Opcional)</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 text-gray-400" size={14} />
                      <input 
                        type="email" 
                        value={patientEmail}
                        onChange={(e) => setPatientEmail(e.target.value)}
                        placeholder="ejemplo@correo.com" 
                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Fecha de cita *</label>
                      <input 
                        type="date" 
                        required 
                        value={appDate}
                        onChange={(e) => setAppDate(e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Hora de cita *</label>
                      <input 
                        type="time" 
                        required 
                        value={appTime}
                        onChange={(e) => setAppTime(e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Observaciones / Tratamiento relacionado</label>
                    <textarea 
                      placeholder="Si consume alguna medicación actualmente, coméntelo aquí." 
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white transition text-[11px]"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit" 
                    id="btn-confirm-booking"
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition duration-150 cursor-pointer"
                  >
                    Confirmar mi Cita
                  </button>
                  <p className="text-[10px] text-gray-400 text-center mt-2 leading-relaxed">
                    Al confirmar, se compromete a cumplir las normas de preparación pre-analítica especificadas.
                  </p>
                </div>
              </form>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-center text-xs text-amber-900 space-y-2">
                <AlertCircle className="mx-auto text-amber-600" size={24} />
                <p className="font-bold font-sans">Ningún servicio seleccionado</p>
                <p className="text-gray-600">Por favor, haga clic en alguno de los servicios clínicos a la izquierda para poder habilitar el formulario de reserva con sus datos.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
