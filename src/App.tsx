import React, { useState, useEffect } from "react";
import { 
  HeartPulse, 
  Layers, 
  Pill, 
  ClipboardCheck, 
  Bot, 
  Calendar, 
  Clock, 
  Award,
  Shield, 
  MapPin, 
  Menu, 
  X,
  Plus
} from "lucide-react";
import ClinicalDashboard from "./components/ClinicalDashboard";
import ClinicalServices from "./components/ClinicalServices";
import MyPillbox from "./components/MyPillbox";
import PrescriptionRenewal from "./components/PrescriptionRenewal";
import ChatAdvisor from "./components/ChatAdvisor";
import { Appointment } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("inicio");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prefilledMed, setPrefilledMed] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load appointments
  useEffect(() => {
    const saved = localStorage.getItem("vecindario_appointments");
    if (saved) {
      try {
        setAppointments(JSON.parse(saved));
      } catch (e) {
        setAppointments([]);
      }
    } else {
      // Demo active appointment
      const demoApps: Appointment[] = [
        {
          id: "app-demo-1",
          serviceId: "tension",
          serviceName: "Control de Tensión Arterial y Cribado de Riesgo",
          patientName: "Mariama Kujabi",
          patientPhone: "+34 600 123 456",
          patientEmail: "mariama@ejemplo.com",
          appointmentDate: "2026-06-05",
          appointmentTime: "10:30",
          status: "pendiente",
          createdAt: new Date().toISOString()
        }
      ];
      setAppointments(demoApps);
      localStorage.setItem("vecindario_appointments", JSON.stringify(demoApps));
    }
  }, []);

  const handleAddAppointment = (app: Appointment) => {
    const updated = [app, ...appointments];
    setAppointments(updated);
    localStorage.setItem("vecindario_appointments", JSON.stringify(updated));
  };

  const handleAddMedToRenewal = (medName: string) => {
    setPrefilledMed(medName);
  };

  const handleClearPrefilledModel = () => {
    setPrefilledMed("");
  };

  const navigationItems = [
    { id: "inicio", label: "Gabinete Clínico", icon: <Layers size={16} /> },
    { id: "servicios", label: "Citas y Cribados", icon: <Calendar size={16} /> },
    { id: "pastillero", label: "Mi Pastillero", icon: <Pill size={16} /> },
    { id: "pedidos", label: "Preparar Pedidos", icon: <ClipboardCheck size={16} /> },
    { id: "consulta", label: "Consulta IA", icon: <Bot size={16} /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" id="app-root">
      
      {/* Upper Information Bar */}
      <div className="bg-emerald-950 text-emerald-100 px-4 py-1.5 text-[11px] font-sans flex flex-wrap justify-between items-center gap-2 border-b border-emerald-900">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <MapPin size={12} className="text-emerald-400" /> Calle Agaldar 79, Vecindario (Las Palmas)
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline flex items-center gap-1">
            <Clock size={12} className="text-emerald-400" /> Urgencias y Atención: +34 928 75 12 34
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 bg-emerald-900 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded-md font-semibold font-mono">
            <Shield size={10} className="text-emerald-400" /> Conexión Segura (RGPD)
          </span>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs" id="main-app-header">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
          
          {/* Logo & title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("inicio")}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <HeartPulse size={22} />
            </div>
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 block mb-0.5">Farmacia Vecindario</span>
              <h1 className="text-base font-black text-gray-950 tracking-tight leading-none">Atención Clínica Digital</h1>
            </div>
          </div>

          {/* Desktop Tab Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <nav className="flex space-x-1.5" id="nav-desktop">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition duration-150 cursor-pointer ${activeTab === item.id ? "bg-emerald-800 text-white shadow-sm" : "text-gray-600 hover:text-emerald-900 hover:bg-emerald-50"}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            
            {/* Minimal Right Header Avatar of Mariama */}
            <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-emerald-600/40 shrink-0 select-none" title="Mariama Kujabi">
              <img 
                src="/src/assets/images/mariama_profile_1779985973462.png" 
                alt="Mariama Kujabi Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Mobile Menu Icon */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 px-2 text-gray-500 hover:text-emerald-800 rounded-lg hover:bg-gray-50 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1.5 shadow-md flex flex-col" id="mobile-drawer">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold transition ${activeTab === item.id ? "bg-emerald-800 text-white" : "text-gray-600 hover:bg-emerald-50"}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Body Layout content with Max boundary spacing */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8" id="app-main-content">
        
        {/* Dynamic tabs selector */}
        {activeTab === "inicio" && (
          <ClinicalDashboard 
            appointments={appointments} 
            onNavigate={(tab) => {
              if (tab === "servicios") setActiveTab("servicios");
              if (tab === "pedidos") setActiveTab("pedidos");
            }} 
          />
        )}

        {activeTab === "servicios" && (
          <ClinicalServices 
            onAddAppointment={handleAddAppointment} 
          />
        )}

        {activeTab === "pastillero" && (
          <MyPillbox 
            onAddMedicationToRenewal={handleAddMedToRenewal}
            onNavigate={(tab) => {
              if (tab === "receta") setActiveTab("pedidos");
            }}
          />
        )}

        {activeTab === "pedidos" && (
          <PrescriptionRenewal 
            prefilledMedication={prefilledMed}
            onClearPrefilledMedication={handleClearPrefilledModel}
          />
        )}

        {activeTab === "consulta" && (
          <ChatAdvisor />
        )}

      </main>

      {/* Clean high-contrast digital medical Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-[11px] text-gray-500 shrink-0 font-sans mt-auto" id="app-footer">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Farmacia Clínica Vecindario. Todos los derechos reservados. Desarrollado con tecnología digital asistida por IA.</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1 font-semibold text-emerald-800">
              <Award size={12} className="text-emerald-600" /> Farmacia Oficial Registrada
            </span>
            <span>•</span>
            <span className="text-gray-400">Protección de Datos Médicos SCS</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
