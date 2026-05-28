import React, { useState, useEffect } from "react";
import { 
  HeartPulse, 
  Droplet, 
  Calendar, 
  ChevronRight, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  AlertTriangle,
  MapPin,
  Phone,
  Clock3,
  TrendingDown,
  TrendingUp,
  Award
} from "lucide-react";
import { CLINICAL_SERVICES, HEALTH_TIPS } from "../data";
import { Appointment } from "../types";

interface MetricLog {
  id: string;
  type: "tension" | "glucosa";
  date: string;
  sys?: number; // Systolic
  dia?: number; // Diastolic
  sugar?: number; // Blood sugar mg/dL
  mealStatus?: "ayunas" | "postprandial";
  status: string;
  color: string;
}

interface ClinicalDashboardProps {
  appointments: Appointment[];
  onNavigate: (tab: string) => void;
}

export default function ClinicalDashboard({ appointments, onNavigate }: ClinicalDashboardProps) {
  const [metrics, setMetrics] = useState<MetricLog[]>([]);
  
  // Tensión Form State
  const [systolic, setSystolic] = useState<string>("120");
  const [diastolic, setDiastolic] = useState<string>("80");
  
  // Glucosa Form State
  const [glucose, setGlucose] = useState<string>("95");
  const [mealStatus, setMealStatus] = useState<"ayunas" | "postprandial">("ayunas");
  
  // Load saved metrics
  useEffect(() => {
    const saved = localStorage.getItem("vecindario_clinical_metrics");
    if (saved) {
      try {
        setMetrics(JSON.parse(saved));
      } catch (e) {
        setMetrics([]);
      }
    } else {
      // Setup some default demo metrics so they don't look empty initially.
      const initialLogs: MetricLog[] = [
        {
          id: "log-1",
          type: "tension",
          date: "2026-05-24T09:30:00Z",
          sys: 118,
          dia: 76,
          status: "Óptima (Saludable)",
          color: "bg-emerald-500 text-white"
        },
        {
          id: "log-2",
          type: "glucosa",
          date: "2026-05-25T08:15:00Z",
          sugar: 92,
          mealStatus: "ayunas",
          status: "Normal (< 100 mg/dL)",
          color: "bg-emerald-500 text-white"
        }
      ];
      setMetrics(initialLogs);
      localStorage.setItem("vecindario_clinical_metrics", JSON.stringify(initialLogs));
    }
  }, []);

  const saveMetrics = (newMetrics: MetricLog[]) => {
    setMetrics(newMetrics);
    localStorage.setItem("vecindario_clinical_metrics", JSON.stringify(newMetrics));
  };

  const handleAddTension = (e: React.FormEvent) => {
    e.preventDefault();
    const sys = Number(systolic);
    const dia = Number(diastolic);
    
    if (isNaN(sys) || isNaN(dia) || sys <= 0 || dia <= 0) return;

    let status = "";
    let color = "";

    if (sys < 120 && dia < 80) {
      status = "Presión Óptima";
      color = "border-emerald-500 bg-emerald-50 text-emerald-700 dark:text-emerald-800";
    } else if (sys <= 129 && dia <= 84) {
      status = "Presión Normal";
      color = "border-teal-500 bg-teal-50 text-teal-700 dark:text-teal-800";
    } else if ((sys >= 130 && sys <= 139) || (dia >= 85 && dia <= 89)) {
      status = "Normal Alta (Prehipertensión)";
      color = "border-amber-500 bg-amber-50 text-amber-800";
    } else if ((sys >= 140 && sys <= 159) || (dia >= 90 && dia <= 99)) {
      status = "Hipertensión Grado 1";
      color = "border-orange-500 bg-orange-50 text-orange-800";
    } else {
      status = "Hipertensión Grado 2 (Consultar Médico)";
      color = "border-rose-500 bg-rose-50 text-rose-800";
    }

    const newLog: MetricLog = {
      id: "log-" + Date.now(),
      type: "tension",
      date: new Date().toISOString(),
      sys,
      dia,
      status,
      color
    };

    saveMetrics([newLog, ...metrics]);
  };

  const handleAddGlucose = (e: React.FormEvent) => {
    e.preventDefault();
    const sugarVal = Number(glucose);
    if (isNaN(sugarVal) || sugarVal <= 0) return;

    let status = "";
    let color = "";

    if (mealStatus === "ayunas") {
      if (sugarVal < 100) {
        status = "Normal en ayunas";
        color = "border-emerald-500 bg-emerald-50 text-emerald-700 dark:text-emerald-800";
      } else if (sugarVal >= 100 && sugarVal <= 125) {
        status = "Prediabetes (Glucosa alterada)";
        color = "border-amber-500 bg-amber-50 text-amber-800";
      } else {
        status = "Nivel Elevado (Estudiar Diabetes)";
        color = "border-rose-500 bg-rose-50 text-rose-800";
      }
    } else { // postprandial (2 horas después de comer)
      if (sugarVal < 140) {
        status = "Normal Post-prandial";
        color = "border-emerald-500 bg-emerald-50 text-emerald-700 dark:text-emerald-800";
      } else if (sugarVal >= 140 && sugarVal <= 199) {
        status = "Prediabetes";
        color = "border-amber-500 bg-amber-50 text-amber-800";
      } else {
        status = "Hiperglucemia Post-prandial";
        color = "border-rose-500 bg-rose-50 text-rose-800";
      }
    }

    const newLog: MetricLog = {
      id: "log-" + Date.now(),
      type: "glucosa",
      date: new Date().toISOString(),
      sugar: sugarVal,
      mealStatus,
      status,
      color
    };

    saveMetrics([newLog, ...metrics]);
  };

  const handleDeleteMetric = (id: string) => {
    const updated = metrics.filter(m => m.id !== id);
    saveMetrics(updated);
  };

  // Filter current active pending appointments
  const activeAppointments = appointments.filter(a => a.status === "pendiente" || a.status === "confirmada");

  return (
    <div className="space-y-8" id="dashboard-container">
      {/* Clinica Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-800 to-teal-700 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-lg" id="dashboard-hero">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <HeartPulse size={200} />
        </div>
        <div className="max-w-2xl relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1 bg-emerald-500 md:bg-emerald-500/30 text-emerald-100 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase">
            <Award size={13} /> Tu Salud Digitalizada
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Farmacia Clínica Vecindario
          </h1>
          <p className="text-emerald-100 text-sm sm:text-base leading-relaxed max-w-lg">
            Te damos la bienvenida a tu portal de atención personalizada en el sureste de Gran Canaria. Registra tus constantes, organiza tus tomas y gestiona tus reservas de cribado preventivo fácilmente.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button 
              id="hero-btn-citas"
              onClick={() => onNavigate("servicios")}
              className="px-5 py-2.5 bg-white text-emerald-900 rounded-xl font-medium text-sm hover:bg-emerald-50 transition duration-150 shadow-md cursor-pointer"
            >
              Reservar Cribado Clínico
            </button>
            <button 
              id="hero-btn-pedidos"
              onClick={() => onNavigate("pedidos")}
              className="px-5 py-2.5 bg-emerald-600 border border-emerald-500 hover:bg-emerald-700 text-white rounded-xl font-medium text-sm transition duration-150 cursor-pointer"
            >
              Preparar Mis Pedidos
            </button>
          </div>
        </div>
      </div>

      {/* Grid Layout of Metrics + Appointments Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns - Metric Logs and Registries (size 2) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Constantes Clínicas - Registro Interactivo */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs" id="interactive-metrics">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-950 flex items-center gap-2">
                  <HeartPulse className="text-emerald-600" size={22} />
                  Mi Historial Clínico Digital
                </h2>
                <p className="text-gray-500 text-xs mt-1">Registra de manera autónoma tus valores en Vecindario para mostrarlos en consulta presencial.</p>
              </div>
            </div>

            {/* Metric Input Forms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
              
              {/* Tension form */}
              <form onSubmit={handleAddTension} className="space-y-3" id="form-tension">
                <div className="font-semibold text-xs uppercase tracking-wider text-gray-700 flex items-center gap-1.5 border-b border-gray-200 pb-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  Control de Presión Arterial
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-gray-500 block mb-1">Sis (Máxima) mmHg</label>
                    <input 
                      type="number" 
                      value={systolic} 
                      onChange={(e) => setSystolic(e.target.value)} 
                      min="60" 
                      max="240" 
                      className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-sm font-semibold text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-gray-500 block mb-1">Dia (Mínima) mmHg</label>
                    <input 
                      type="number" 
                      value={diastolic} 
                      onChange={(e) => setDiastolic(e.target.value)} 
                      min="40" 
                      max="150" 
                      className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-sm font-semibold text-gray-800"
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  id="btn-add-tension"
                  className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium text-xs tracking-wide transition duration-150 cursor-pointer"
                >
                  Registrar Tensión
                </button>
              </form>

              {/* Glucose form */}
              <form onSubmit={handleAddGlucose} className="space-y-3" id="form-glucose">
                <div className="font-semibold text-xs uppercase tracking-wider text-gray-700 flex items-center gap-1.5 border-b border-gray-200 pb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Control de Glucosa Capilar
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-gray-500 block mb-1">Medición mg/dL</label>
                    <input 
                      type="number" 
                      value={glucose} 
                      onChange={(e) => setGlucose(e.target.value)} 
                      min="20" 
                      max="500" 
                      className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-sm font-semibold text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-gray-500 block mb-1">Momento</label>
                    <select
                      value={mealStatus}
                      onChange={(e) => setMealStatus(e.target.value as "ayunas" | "postprandial")}
                      className="w-full px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-medium text-gray-800"
                    >
                      <option value="ayunas">En Ayunas</option>
                      <option value="postprandial">2h Post-comida</option>
                    </select>
                  </div>
                </div>
                <button 
                  type="submit" 
                  id="btn-add-glucose"
                  className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-xs tracking-wide transition duration-150 cursor-pointer"
                >
                  Registrar Glucosa
                </button>
              </form>
            </div>

            {/* List and Diagnostic of Saved Values */}
            <h3 className="text-xs font-semibold uppercase text-gray-700 tracking-wider mt-6 mb-3">Valores recientes</h3>
            {metrics.length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">No hay registros cargados aún en tu dispositivo.</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1" id="metrics-logs-list">
                {metrics.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center justify-between p-3.5 bg-white border border-gray-100 hover:border-gray-200 rounded-xl transition duration-150"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-lg ${item.type === "tension" ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                        {item.type === "tension" ? <HeartPulse size={18} /> : <Droplet size={18} />}
                      </div>
                      <div>
                        {item.type === "tension" ? (
                          <div className="flex items-baseline gap-1.5 text-sm">
                            <span className="font-bold text-gray-900">{item.sys}/{item.dia}</span>
                            <span className="text-xs text-gray-500">mmHg</span>
                          </div>
                        ) : (
                          <div className="flex items-baseline gap-1.5 text-sm">
                            <span className="font-bold text-gray-900">{item.sugar}</span>
                            <span className="text-xs text-gray-500">mg/dL</span>
                            <span className="text-[10px] text-gray-400 italic">({item.mealStatus === "ayunas" ? "Ayuno" : "Post-almuerzo"})</span>
                          </div>
                        )}
                        <span className="text-[11px] text-gray-400">
                          {new Date(item.date).toLocaleDateString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${item.status ? item.status.includes("Óptima") || item.status.includes("Normal") ? "border-emerald-200 bg-emerald-50 text-emerald-800" : item.status.includes("Prehipertensión") || item.status.includes("Prediabetes") ? "border-amber-200 bg-amber-50 text-amber-800" : "border-rose-200 bg-rose-50 text-rose-800" : "bg-gray-100 text-gray-700"}`}>
                        {item.status}
                      </span>
                      <button 
                        onClick={() => handleDeleteMetric(item.id)}
                        className="p-1 px-1.5 text-gray-400 hover:text-rose-600 rounded transition duration-150"
                        title="Eliminar registro"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Información y Consejos de Salud */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HEALTH_TIPS.map((tip, idx) => (
              <div key={idx} className="bg-white border border-gray-100 hover:border-gray-200 rounded-2xl p-5 shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-medium tracking-wide bg-emerald-50 text-emerald-800 uppercase">
                    {tip.category}
                  </span>
                  <h4 className="font-bold text-sm text-gray-900 leading-snug">{tip.title}</h4>
                  <p className="text-gray-500 text-xs leading-relaxed">{tip.summary}</p>
                </div>
                <div className="pt-2 border-t border-gray-50 text-[11px] text-gray-600 bg-gray-50/50 p-2 rounded-lg">
                  {tip.content}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Columns - Scheduled Appointments + Info (size 1) */}
        <div className="space-y-8">
          
          {/* Perfil de la Paciente Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs flex items-center gap-4" id="patient-profile-card">
            <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border-2 border-emerald-500 shadow-sm">
              <img 
                src="/src/assets/images/mariama_profile_1779985973462.png" 
                alt="Mariama Kujabi" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 font-mono block">Ficha de Paciente</span>
              <h4 className="font-extrabold text-sm text-gray-950 font-sans">Mariama Kujabi</h4>
              <p className="text-[10px] text-gray-500 font-medium leading-none">Vecindario • SIP Activo SCS</p>
            </div>
          </div>
          
          {/* Próximas Citas */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs" id="quick-appointments">
            <h3 className="text-base font-bold text-gray-950 flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Calendar className="text-emerald-600" size={18} />
                Mis Citas Clínicas
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full">
                {activeAppointments.length}
              </span>
            </h3>

            {activeAppointments.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-xl space-y-3">
                <p className="text-gray-500 text-xs px-4">No tienes citas programadas pendientes en Vecindario.</p>
                <button 
                  onClick={() => onNavigate("servicios")}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Solicitar Cita
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeAppointments.map((ap) => (
                  <div key={ap.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-gray-900 leading-tight">{ap.serviceName}</h4>
                        <span className="text-[10px] font-medium text-emerald-700 mt-1 block">Técnico Farmacéutico</span>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 rounded-full uppercase tracking-wider">
                        {ap.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 border-t border-gray-100 pt-2">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-gray-400" />
                        <span>{ap.appointmentDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} className="text-gray-400" />
                        <span>{ap.appointmentTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
                
                <button 
                  onClick={() => onNavigate("servicios")}
                  className="w-full text-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center justify-center gap-1 pt-2 cursor-pointer"
                >
                  Ver todos los cribados disponibles <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Local Pharmacy Information */}
          <div className="bg-gray-50 rounded-2xl border border-gray-200/60 p-6 space-y-5" id="pharmacy-contact-info">
            <h3 className="font-bold text-sm text-gray-950 uppercase tracking-wider border-b border-gray-200 pb-2">
              Farmacia Presencial
            </h3>
            
            <div className="space-y-4 text-xs text-gray-700">
              <div className="flex gap-3">
                <MapPin className="text-emerald-700 shrink-0" size={16} />
                <div>
                  <p className="font-semibold text-gray-950">Dirección Clínica</p>
                  <p className="text-gray-500 mt-0.5">Calle Agaldar 79, Vecindario, Las Palmas</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Phone className="text-emerald-700 shrink-0" size={16} />
                <div>
                  <p className="font-semibold text-gray-950">Teléfono y Guardias</p>
                  <p className="text-gray-500 mt-0.5">+34 928 75 12 34</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Clock3 className="text-emerald-700 shrink-0" size={16} />
                <div>
                  <p className="font-semibold text-gray-950 font-sans">Horario de Cribados</p>
                  <p className="text-gray-500 mt-0.5">Lunes a Sábado: 08:30 - 20:30 (Cita obligatoria)</p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl space-y-1.5 text-[11px] leading-relaxed border border-emerald-100">
              <span className="font-bold flex items-center gap-1">
                <AlertTriangle size={13} className="text-emerald-700" /> Servicio Oficial de Salud
              </span>
              Nuestros cribados de hemoglobina y espirometría siguen protocolos del Colegio Oficial de Farmacéuticos de Las Palmas.
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
