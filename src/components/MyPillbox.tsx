import React, { useState, useEffect } from "react";
import { 
  Bell, 
  BellOff, 
  Plus, 
  Trash2, 
  Calendar, 
  AlertCircle, 
  Check, 
  RefreshCcw, 
  Clock, 
  Pill,
  Heart,
  Droplet,
  Flame,
  Activity,
  UserCheck
} from "lucide-react";
import { INITIAL_MEDICATIONS } from "../data";
import { Medication } from "../types";

interface MyPillboxProps {
  onAddMedicationToRenewal: (medName: string) => void;
  onNavigate: (tab: string) => void;
}

export default function MyPillbox({ onAddMedicationToRenewal, onNavigate }: MyPillboxProps) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  
  // Intake tracking State (saved daily take state for the demo)
  const [takenStatus, setTakenStatus] = useState<Record<string, boolean>>({});

  // New Medication Form State
  const [newName, setNewName] = useState<string>("");
  const [newDosage, setNewDosage] = useState<string>("1 comprimido");
  const [newFrequency, setNewFrequency] = useState<string>("Cada 24 horas");
  const [newInstructions, setNewInstructions] = useState<string>("");
  const [newRefills, setNewRefills] = useState<number>(3);
  const [newCategory, setNewCategory] = useState<Medication["category"]>("Otros");
  const [timeMañana, setTimeMañana] = useState<boolean>(true);
  const [timeMediodía, setTimeMediodía] = useState<boolean>(false);
  const [timeTarde, setTimeTarde] = useState<boolean>(false);
  const [timeNoche, setTimeNoche] = useState<boolean>(false);

  // Load Medications
  useEffect(() => {
    const saved = localStorage.getItem("vecindario_medications");
    if (saved) {
      try {
        setMedications(JSON.parse(saved));
      } catch (e) {
        setMedications([]);
      }
    } else {
      setMedications(INITIAL_MEDICATIONS);
      localStorage.setItem("vecindario_medications", JSON.stringify(INITIAL_MEDICATIONS));
    }

    // Load intake taken status
    const savedTaken = localStorage.getItem("vecindario_taken_today");
    if (savedTaken) {
      try {
        setTakenStatus(JSON.parse(savedTaken));
      } catch (e) {
        setTakenStatus({});
      }
    }
  }, []);

  const saveMeds = (newMeds: Medication[]) => {
    setMedications(newMeds);
    localStorage.setItem("vecindario_medications", JSON.stringify(newMeds));
  };

  const toggleReminder = (id: string) => {
    const updated = medications.map(med => {
      if (med.id === id) {
        return { ...med, reminderActive: !med.reminderActive };
      }
      return med;
    });
    saveMeds(updated);
  };

  const handleToggleTaken = (medId: string) => {
    const updated = { ...takenStatus, [medId]: !takenStatus[medId] };
    setTakenStatus(updated);
    localStorage.setItem("vecindario_taken_today", JSON.stringify(updated));
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const times: Medication["timeOfDay"] = [];
    if (timeMañana) times.push("Mañana");
    if (timeMediodía) times.push("Mediodía");
    if (timeTarde) times.push("Tarde");
    if (timeNoche) times.push("Noche");

    if (times.length === 0) {
      alert("Por favor seleccione al menos una hora preferente de toma.");
      return;
    }

    const newMed: Medication = {
      id: "med-" + Date.now(),
      name: newName,
      dosage: newDosage,
      frequency: newFrequency,
      instructions: newInstructions,
      remainingRefills: newRefills,
      needsRenewal: newRefills === 0,
      reminderActive: true,
      timeOfDay: times,
      category: newCategory
    };

    const updated = [...medications, newMed];
    saveMeds(updated);

    // Reset Form
    setNewName("");
    setNewDosage("1 comprimido");
    setNewFrequency("Cada 24 horas");
    setNewInstructions("");
    setNewRefills(3);
    setNewCategory("Otros");
    setTimeMañana(true);
    setTimeMediodía(false);
    setTimeTarde(false);
    setTimeNoche(false);
    setShowAddForm(false);
  };

  const handleDeleteMed = (id: string) => {
    const updated = medications.filter(med => med.id !== id);
    saveMeds(updated);

    // Clean taken status
    const newTaken = { ...takenStatus };
    delete newTaken[id];
    setTakenStatus(newTaken);
    localStorage.setItem("vecindario_taken_today", JSON.stringify(newTaken));
  };

  const handleOrderRenewalClick = (med: Medication) => {
    onAddMedicationToRenewal(med.name);
    onNavigate("receta"); // Navigate to renewal prescription order screen
  };

  // Helper categories icon
  const getCategoryIcon = (category: Medication["category"]) => {
    switch (category) {
      case "Cardiovascular": return <Heart className="text-rose-500" size={16} />;
      case "Diabetes": return <Droplet className="text-emerald-500" size={16} />;
      case "Digestivo": return <Flame className="text-amber-500" size={16} />;
      case "Analgesia": return <Activity className="text-sky-500" size={16} />;
      case "Respiratorio": return <Pill className="text-teal-500" size={16} />;
      default: return <Pill className="text-gray-400" size={16} />;
    }
  };

  return (
    <div className="space-y-6" id="pillbox-container">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-950 flex items-center gap-2">
            <Pill className="text-emerald-600" size={26} />
            Mi Planificador Digital de Medicación
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            Organiza tus recetas, registra tus tomas diarias y pide recargas a la farmacia de Vecindario antes de que caduquen tus cajas.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          id="btn-toggle-add-med"
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer"
        >
          {showAddForm ? "Cerrar Panel" : "Añadir Medicamento"}
          <Plus size={14} />
        </button>
      </div>

      {/* Add Medication Form Panel */}
      {showAddForm && (
        <form 
          onSubmit={handleAddMedication} 
          className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-xs animate-fade-in space-y-4"
          id="add-med-form"
        >
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-200 pb-2">Registrar Nuevo Fármaco en Pastillero</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nombre Comercial / Genérico</label>
              <input 
                type="text" 
                placeholder="Ej. Nolotil 575mg, Losartán 50mg..." 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Dosis (ej. 1 pastilla, 1/2 comp...)</label>
              <input 
                type="text" 
                placeholder="Ej. 1 cápsula" 
                value={newDosage}
                onChange={(e) => setNewDosage(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Frecuencia de tomas</label>
              <input 
                type="text" 
                placeholder="Ej. Cada 8 horas, Una al día..." 
                value={newFrequency}
                onChange={(e) => setNewFrequency(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Categoría Médica</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Medication["category"])}
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium text-gray-800"
              >
                <option value="Cardiovascular">Cardiovascular</option>
                <option value="Diabetes">Diabetes</option>
                <option value="Digestivo">Digestivo</option>
                <option value="Analgesia">Analgesia/Dolor</option>
                <option value="Respiratorio">Respiratorio</option>
                <option value="Otros">Otros / General</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Envases de Recetas Disponibles</label>
              <input 
                type="number" 
                name="remainingRefillsInput"
                value={newRefills}
                onChange={(e) => setNewRefills(Math.max(0, Number(e.target.value)))}
                min="0"
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Instrucciones Especiales</label>
              <input 
                type="text" 
                placeholder="Ej. Con las comidas, en ayunas..." 
                value={newInstructions}
                onChange={(e) => setNewInstructions(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-xs font-medium"
              />
            </div>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-2">
            <span className="text-xs font-bold text-gray-800 block">Momento del día para la toma (Seleccione varias):</span>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={timeMañana} 
                  onChange={(e) => setTimeMañana(e.target.checked)}
                  className="rounded text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                🌅 Mañana (Desayuno)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={timeMediodía} 
                  onChange={(e) => setTimeMediodía(e.target.checked)}
                  className="rounded text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                ☀️ Mediodía (Almuerzo)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={timeTarde} 
                  onChange={(e) => setTimeTarde(e.target.checked)}
                  className="rounded text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                🌆 Tarde (Merienda)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={timeNoche} 
                  onChange={(e) => setTimeNoche(e.target.checked)}
                  className="rounded text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                🌙 Noche (Cena/Antes de dormir)
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-100 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              id="btn-sub-add-med"
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Registrar Medicamento
            </button>
          </div>
        </form>
      )}

      {/* Grid List of Medications */}
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 mt-4">Mis Tratamientos Activos</h3>
      {medications.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-200">
          <Pill size={48} className="mx-auto text-gray-300 mb-3" />
          <h4 className="text-sm font-bold text-gray-800">No hay medicamentos en tu pastillero digital</h4>
          <p className="text-gray-500 text-xs mt-1 px-4">Utiliza el botón de Añadir Medicamento arriba para crear tu listado personalizado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="meds-grid">
          {medications.map((med) => {
            const isTaken = takenStatus[med.id] || false;
            return (
              <div 
                key={med.id}
                className={`bg-white rounded-2xl border transition duration-150 p-5 space-y-4 flex flex-col justify-between shadow-xs ${isTaken ? "border-emerald-200 bg-emerald-50/20" : "border-gray-200 hover:border-gray-300"}`}
              >
                {/* Header: Name, Alarm alert, remove */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-gray-100 dark:bg-gray-100/80 rounded-lg">
                        {getCategoryIcon(med.category)}
                      </div>
                      <h4 className="font-extrabold text-sm text-gray-950 font-sans tracking-tight">{med.name}</h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Toggle reminder button */}
                      <button 
                        onClick={() => toggleReminder(med.id)}
                        className={`p-1.5 rounded-lg transition ${med.reminderActive ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-gray-400 hover:text-gray-600"}`}
                        title={med.reminderActive ? "Alarma digital activa para avisarte" : "Alarma desactivada"}
                      >
                        {med.reminderActive ? <Bell size={14} /> : <BellOff size={14} />}
                      </button>
                      <button
                        onClick={() => handleDeleteMed(med.id)}
                        className="p-1.5 rounded-lg text-gray-300 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Eliminar de mi pastillero"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Dose and timings information */}
                  <div className="grid grid-cols-2 gap-4 text-xs pt-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Dosificación</span>
                      <span className="font-semibold text-gray-800">{med.dosage} / {med.frequency}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Horario de Toma</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {med.timeOfDay.map((time, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-100/70 text-emerald-800 text-[9px] font-bold rounded-md">
                            {time}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {med.instructions && (
                    <p className="text-gray-500 text-xs italic bg-gray-50 border-l-2 border-emerald-500 p-2 rounded-r-lg mt-1.5">
                      💡 {med.instructions}
                    </p>
                  )}
                </div>

                {/* Footer: Taken today trigger, remains & renewal warnings */}
                <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  {/* Stock counter */}
                  <div className="flex items-center gap-1.5">
                    {med.remainingRefills === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-600 uppercase bg-rose-50 px-2 py-1 rounded-md border border-rose-100 animate-pulse">
                        <AlertCircle size={12} /> Receta Agotada
                      </span>
                    ) : (
                      <span className="text-xs text-gray-600 font-medium">
                        Cajas / Recarga: <strong className="text-gray-900">{med.remainingRefills}</strong> disponibles
                      </span>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2">
                    {/* If stock is 0, give order/renewal quick trigger */}
                    {med.remainingRefills === 0 && (
                      <button
                        onClick={() => handleOrderRenewalClick(med)}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                      >
                        <RefreshCcw size={12} /> Renovar Receta
                      </button>
                    )}

                    {/* Today taken tracker toggle */}
                    <button
                      onClick={() => handleToggleTaken(med.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${isTaken ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                    >
                      {isTaken ? (
                        <>
                          <Check size={14} /> Tomado hoy
                        </>
                      ) : (
                        "Registrar toma hoy"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Info card explaining automatic renewal orders */}
      <div className="bg-emerald-800 text-emerald-50 rounded-2xl p-5 flex items-start gap-3.5 border border-emerald-700">
        <UserCheck className="shrink-0 mt-0.5 text-emerald-300" size={20} />
        <div className="space-y-1">
          <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-200">Atención Directa Vecindario</h4>
          <p className="text-xs leading-relaxed text-emerald-100">
            ¿Notas que te faltan recetas en el sistema del Servicio Canario de Salud (SCS)? Puedes enviarnos un borrador con la foto de tu cartilla de tratamiento mediante el portal de <strong>Preparación de Pedidos</strong> y nuestros farmacéuticos se encargarán de tenerlo listo para tu recogida, protegiendo tu adherencia al tratamiento.
          </p>
        </div>
      </div>
    </div>
  );
}
