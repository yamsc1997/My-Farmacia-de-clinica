import React, { useState, useEffect } from "react";
import { 
  ClipboardCheck, 
  Upload, 
  Trash2, 
  Plus, 
  Calendar, 
  Clock, 
  Camera, 
  UserCheck, 
  Clock3, 
  CheckCircle,
  FileText,
  AlertCircle
} from "lucide-react";
import { RenewalOrder } from "../types";

interface PrescriptionRenewalProps {
  prefilledMedication: string;
  onClearPrefilledMedication: () => void;
}

export default function PrescriptionRenewal({ prefilledMedication, onClearPrefilledMedication }: PrescriptionRenewalProps) {
  const [orders, setOrders] = useState<RenewalOrder[]>([]);
  
  // Form State
  const [patientName, setPatientName] = useState("");
  const [patientDni, setPatientDni] = useState("");
  const [medInputList, setMedInputList] = useState<{ name: string; quantity: number }[]>([
    { name: "", quantity: 1 }
  ]);
  const [pickupDate, setPickupDate] = useState("");
  const [notes, setNotes] = useState("");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [orderNotification, setOrderNotification] = useState<string | null>(null);

  // Pre-fill if there is an active prefilledMedication trigger (from Pillbox "Renovar")
  useEffect(() => {
    if (prefilledMedication) {
      setMedInputList([{ name: prefilledMedication, quantity: 1 }]);
      onClearPrefilledMedication(); // trigger consumed
    }
  }, [prefilledMedication]);

  // Load orders history
  useEffect(() => {
    const saved = localStorage.getItem("vecindario_renewal_orders");
    if (saved) {
      try {
        setOrders(JSON.parse(saved));
      } catch (e) {
        setOrders([]);
      }
    } else {
      // Simulating some past successful orders
      const demoOrders: RenewalOrder[] = [
        {
          id: "ord-1",
          patientName: "Mariama Kujabi",
          patientDni: "12345678X",
          medications: [
            { name: "Omeprazol 20mg", quantity: 2 },
            { name: "Atorvastatina 20mg", quantity: 1 }
          ],
          notes: "Recoger preferiblemente por la tarde",
          status: "listo_para_recoger",
          pickupDate: "2026-05-27",
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      setOrders(demoOrders);
      localStorage.setItem("vecindario_renewal_orders", JSON.stringify(demoOrders));
    }
  }, []);

  const saveOrders = (newOrders: RenewalOrder[]) => {
    setOrders(newOrders);
    localStorage.setItem("vecindario_renewal_orders", JSON.stringify(newOrders));
  };

  // Medication list handlers
  const handleMedChange = (index: number, field: "name" | "quantity", value: any) => {
    const list = [...medInputList];
    if (field === "name") {
      list[index].name = value;
    } else {
      list[index].quantity = Math.max(1, Number(value));
    }
    setMedInputList(list);
  };

  const handleAddMedRow = () => {
    setMedInputList([...medInputList, { name: "", quantity: 1 }]);
  };

  const handleRemoveMedRow = (index: number) => {
    if (medInputList.length === 1) return;
    setMedInputList(medInputList.filter((_, idx) => idx !== index));
  };

  // Drag & Drop Handling
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    // Read file as base64 data to fully simulate upload/display in React
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Filter empty items
    const filteredMeds = medInputList.filter(m => m.name.trim() !== "");
    if (filteredMeds.length === 0) {
      alert("Por favor añada al menos un medicamento con su denominación.");
      return;
    }

    if (!patientName.trim() || !patientDni.trim() || !pickupDate) {
      alert("Por favor complete su Nombre, DNI y Fecha de Recogida.");
      return;
    }

    const newOrder: RenewalOrder = {
      id: "ord-" + Date.now(),
      patientName,
      patientDni,
      medications: filteredMeds,
      recipeImage: uploadedImage || undefined,
      notes,
      status: "pendiente",
      pickupDate,
      createdAt: new Date().toISOString()
    } as any; // Cast for custom key properties safety

    const updated = [newOrder, ...orders];
    saveOrders(updated);

    // Reset Form
    setMedInputList([{ name: "", quantity: 1 }]);
    setPickupDate("");
    setNotes("");
    setUploadedImage(null);
    setOrderNotification("¡Pedido enviado correctamente! Recogida prevista para el " + pickupDate);

    // Auto dismiss notification
    setTimeout(() => {
      setOrderNotification(null);
    }, 6000);
  };

  // Delete an order from memory
  const handleDeleteOrder = (id: string) => {
    const updated = orders.filter(o => o.id !== id);
    saveOrders(updated);
  };

  // Render order status pill tags beautifully
  const getStatusPill = (status: "pendiente" | "procesando" | "listo_para_recoger") => {
    switch (status) {
      case "listo_para_recoger":
        return (
          <span className="px-3 py-1 text-[10px] font-extrabold bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200 uppercase tracking-wide">
            Listo Para Recoger
          </span>
        );
      case "procesando":
        return (
          <span className="px-3 py-1 text-[10px] font-extrabold bg-blue-100 text-blue-800 rounded-full border border-blue-200 uppercase tracking-wide animate-pulse">
            Procesando (Verificando Receta)
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 text-[10px] font-extrabold bg-amber-100 text-amber-800 rounded-full border border-amber-200 uppercase tracking-wide">
            Pendiente de Recibir
          </span>
        );
    }
  };

  return (
    <div className="space-y-8" id="renewals-view-root">
      <div>
        <h2 className="text-2xl font-black text-gray-950 flex items-center gap-2">
          <ClipboardCheck className="text-emerald-600" size={26} />
          Preparación y Recargas de Receta Médica SCS
        </h2>
        <p className="text-gray-500 text-xs mt-1">
          Ahorra colas y tiempos de espera. Adjunta tu plan de tratamiento digital o indícanos qué necesitas y nuestro equipo farmacéutico en Vecindario lo preparará con antelación.
        </p>
      </div>

      {orderNotification && (
        <div className="bg-emerald-600 text-white rounded-xl p-4 shadow-md text-xs font-semibold flex items-center gap-2 animate-bounce" id="success-banner">
          <CheckCircle size={18} />
          <span>{orderNotification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form (size 2) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleFormSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-6 shadow-xs">
            
            {/* Paciente Section */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                1. Datos Básicos Incorporados
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Nombre Completo del Titular *</label>
                  <input 
                    type="text" 
                    required 
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Ej. Mariama Kujabi"
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-50/50 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">DNI / NIE / Tarjeta Sanitaria (SCS) *</label>
                  <input 
                    type="text" 
                    required 
                    value={patientDni}
                    onChange={(e) => setPatientDni(e.target.value)}
                    placeholder="Ej. 12345678X"
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-50/50 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Plan de tratamiento adjunto */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                2. Adjuntar Receta o Cartilla de Tratamiento (Opcional)
              </h3>
              
              <div 
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${dragActive ? "border-emerald-600 bg-emerald-50/10" : "border-gray-200 hover:border-gray-300 bg-gray-50/30"}`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-loader")?.click()}
              >
                <input 
                  type="file" 
                  id="file-loader" 
                  accept="image/*,.pdf" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                
                {uploadedImage ? (
                  <div className="space-y-2">
                    <img 
                      src={uploadedImage} 
                      alt="Plan de tratamiento" 
                      className="mx-auto max-h-32 object-contain rounded-lg border border-gray-200"
                    />
                    <p className="text-[11px] text-emerald-700 font-bold">¡Tratamiento cargado con éxito!</p>
                    <button 
                      type="button" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedImage(null);
                      }}
                      className="px-2.5 py-1 text-[10px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
                    >
                      Quitar Archivo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 text-gray-500 text-xs">
                    <Upload className="mx-auto text-emerald-600" size={32} />
                    <p className="font-bold px-4 leading-normal">
                      Arrastre o haga clic para subir su plan de tratamiento SCS
                    </p>
                    <p className="text-[10px] text-gray-400">Archivos PDF o Imágenes admitidos. Protegido rigurosamente mediante RGPD médico.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Medicamentos a preparar */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                3. Listado de Medicinas Solicitadas
              </h3>

              <div className="space-y-3" id="medication-inputs-container">
                {medInputList.map((med, idx) => (
                  <div key={idx} className="flex gap-3 items-center" id={`med-row-${idx}`}>
                    <div className="flex-1">
                      <input 
                        type="text" 
                        required={idx === 0}
                        value={med.name}
                        onChange={(e) => handleMedChange(idx, "name", e.target.value)}
                        placeholder="Nombre completo del fármaco (Ej. Metformina 850mg)"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-gray-50/50"
                      />
                    </div>
                    
                    <div className="w-24 shrink-0">
                      <input 
                        type="number" 
                        required
                        min="1"
                        max="10"
                        value={med.quantity}
                        onChange={(e) => handleMedChange(idx, "quantity", e.target.value)}
                        placeholder="Cajas"
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-gray-50/50 text-center font-bold"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveMedRow(idx)}
                      disabled={medInputList.length === 1}
                      className="p-2 text-gray-400 hover:text-rose-600 rounded-lg disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddMedRow}
                id="btn-add-row"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50 rounded-lg font-bold transition cursor-pointer"
              >
                <Plus size={14} /> Añadir Fármaco Adicional
              </button>
            </div>

            {/* Date pickup selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-4 border-t border-gray-100">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Deseo recogerlo el día *</label>
                <input 
                  type="date" 
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Notas / Observaciones de recogida</label>
                <input 
                  type="text" 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Enviaré a mi hijo a retirar la medicación."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>
            </div>

            <button 
              type="submit" 
              id="btn-submit-order"
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition cursor-pointer"
            >
              Enviar Pedido de Preparación
            </button>
          </form>
        </div>

        {/* Right Columns: Historial of pedidos (size 1) */}
        <div className="space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">Estado de mis pedidos</h3>

          {orders.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center text-gray-500 text-xs">
              No tienes pedidos de preparación cargados actualmente.
            </div>
          ) : (
            <div className="space-y-4" id="orders-list-history">
              {orders.map((o) => (
                <div key={o.id} className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Código de Pedido</span>
                      <strong className="text-xs text-gray-900 font-mono">#{o.id.substring(4)}</strong>
                    </div>
                    {getStatusPill(o.status)}
                  </div>

                  <div className="bg-gray-50 p-2.5 rounded-lg text-xs font-medium space-y-1 text-gray-800 font-sans">
                    <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Productos incluidos</span>
                    {o.medications.map((m, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>• {m.name}</span>
                        <span className="font-bold text-gray-600">x{m.quantity} u</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500 border-t border-gray-100 pt-2.5">
                    <div>
                      <span className="font-semibold block text-gray-400">Fecha de Pedido</span>
                      <span>{new Date(o.createdAt).toLocaleDateString("es-ES")}</span>
                    </div>
                    <div>
                      <span className="font-semibold block text-gray-400">Recogida Estimada</span>
                      <span className="font-bold text-emerald-800">{o.pickupDate}</span>
                    </div>
                  </div>

                  {o.notes && (
                    <p className="text-[10px] text-gray-400 leading-normal italic bg-amber-50/40 p-1.5 rounded-md border-l-2 border-amber-300">
                      💡 {o.notes}
                    </p>
                  )}

                  {/* Quick simulated trigger to update state to 'listo_para_recoger' or 'procesando' for the simulation */}
                  <div className="flex justify-between items-center pt-2 gap-2 border-t border-gray-50">
                    <button 
                      onClick={() => {
                        const nextStatusMap: Record<string, "pendiente" | "procesando" | "listo_para_recoger"> = {
                          "pendiente": "procesando",
                          "procesando": "listo_para_recoger",
                          "listo_para_recoger": "pendiente"
                        };
                        const updated = orders.map(ord => ord.id === o.id ? { ...ord, status: nextStatusMap[ord.status] } : ord);
                        saveOrders(updated);
                      }}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-[9px] font-bold transition"
                      title="Simular actualización del farmacéutico en Vecindario"
                    >
                      Refrescar Estado (Simular)
                    </button>

                    <button 
                      onClick={() => handleDeleteOrder(o.id)}
                      className="p-1 px-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                      title="Quitar de mi historial"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl p-5 leading-relaxed text-xs space-y-2">
            <span className="font-bold flex items-center gap-1 text-blue-800">
              <AlertCircle size={14} /> Información de Recogida
            </span>
            <p>
              Por imperativo regulador nacional de farmacia, para la recogida física de cualquier fármaco que requiera receta (SCS), el paciente o tutor designado <strong>debe obligatoriamente presentar la tarjeta sanitaria oficial</strong> en nuestra farmacia física de Vecindario.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
