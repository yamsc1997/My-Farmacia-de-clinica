import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Trash2, 
  Sparkles, 
  User, 
  AlertTriangle,
  HeartPulse, 
  Droplet, 
  AlertCircle,
  HelpCircle,
  ChevronRight
} from "lucide-react";
import { ChatMessage } from "../types";

export default function ChatAdvisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  // Suggested diagnostic templates
  const SUGGESTIONS = [
    {
      title: "Control de Tensión",
      query: "¿Cómo debo prepararme y colocarme el brazo para medir correctamente la tensión arterial?"
    },
    {
      title: "Glucosa en Ayunas",
      query: "¿Cuántas horas de ayuno estricto son necesarias para el análisis capilar de azúcar y qué se puede tomar?"
    },
    {
      title: "Conservar Fármacos",
      query: "¿Cómo afecta el calor de Gran Canaria a mis cápsulas y cómo debo proteger la insulina en verano?"
    },
    {
      title: "Interacciones de Hierbas",
      query: "Tomo Losartán y me han sugerido infusiones de cola de caballo. ¿Existe alguna interacción?"
    }
  ];

  // Load chat memory if exists
  useEffect(() => {
    const saved = localStorage.getItem("vecindario_clinical_chats");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        setMessages([]);
      }
    } else {
      // Welcome message from the virtual clinical pharmacist
      const welcome: ChatMessage = {
        id: "wel-1",
        role: "model",
        content: `👋 ¡Hola, Mariama! Te doy la bienvenida a nuestro **Asistente Clínico Farmacéutico Digital** para la comunidad de Vecindario.

Estoy programado para ayudarte a resolver dudas sobre:
* **Pautas de administración**: Cuándo es idóneo tomar sus cápsulas o soluciones.
* **Preparación analítica**: Cómo acudir correctamente acondicionado a sus cribados.
* **Seguridad y alertabilidad**: Qué hacer si percibe interacciones o reacciones.

*¿En qué puedo orientarte hoy? Selecciona alguna de las consultas habituales abajo o escríbeme directamente tu duda terapéutica.*`,
        timestamp: new Date().toISOString()
      };
      setMessages([welcome]);
      localStorage.setItem("vecindario_clinical_chats", JSON.stringify([welcome]));
    }
  }, []);

  // Sync scroll
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const saveChats = (newMsgs: ChatMessage[]) => {
    setMessages(newMsgs);
    localStorage.setItem("vecindario_clinical_chats", JSON.stringify(newMsgs));
  };

  const clearChatHistory = () => {
    if (window.confirm("¿Deseas vaciar la conversación actual con el asistente clínico?")) {
      const welcome: ChatMessage = {
        id: "wel-reset",
        role: "model",
        content: `Hola de nuevo. El historial ha sido vaciado de forma segura de tu dispositivo navegador. ¿Qué consulta deseas realizar ahora?`,
        timestamp: new Date().toISOString()
      };
      saveChats([welcome]);
      setErrorMsg(null);
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMsg];
    saveChats(updatedMessages);
    setInputMessage("");
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only send necessary fields to comply with express payload schema
        body: JSON.stringify({ 
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })) 
        })
      });

      if (!response.ok) {
        throw new Error("No pudimos conectar con el servidor clínico. Verifique su conexión.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        role: "model",
        content: data.content || "Lo lamento, no he podido procesar esa respuesta médica en este momento. Intente de nuevo.",
        timestamp: new Date().toISOString()
      };

      saveChats([...updatedMessages, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al conectar con la IA de salud.");
    } finally {
      setLoading(false);
    }
  };

  // Convert raw markdown blocks roughly to HTML elements (avoiding full library sizes for maximum build speed and lightness)
  const formatText = (text: string) => {
    return text.split("\n").map((line, index) => {
      let content = line;
      
      // Bullets check
      let isBullet = false;
      if (content.trim().startsWith("* ") || content.trim().startsWith("- ")) {
        isBullet = true;
        content = content.replace(/^[\s*-]+/, "").trim();
      }

      // Bold tag converter
      const regexBold = /\*\*(.*?)\*\*/g;
      const chunks = [];
      let lastIndex = 0;
      let match;

      while ((match = regexBold.exec(content)) !== null) {
        if (match.index > lastIndex) {
          chunks.push(React.createElement("span", { key: `t-${lastIndex}` }, content.substring(lastIndex, match.index)));
        }
        chunks.push(React.createElement("strong", { key: `b-${match.index}`, className: "font-semibold text-gray-950 bg-emerald-50/70 px-1 rounded" }, match[1]));
        lastIndex = regexBold.lastIndex;
      }

      if (lastIndex < content.length) {
        chunks.push(React.createElement("span", { key: `t-${lastIndex}` }, content.substring(lastIndex)));
      }

      const resultElement = chunks.length > 0 ? chunks : content;

      if (isBullet) {
        return (
          <li key={index} className="ml-4 list-disc pl-1 mb-1.5 text-xs text-gray-800 leading-relaxed font-sans">
            {resultElement}
          </li>
        );
      }

      if (content === "") {
        return <div key={index} className="h-2.5"></div>;
      }

      return (
        <p key={index} className="mb-2 text-xs text-gray-800 leading-relaxed font-sans">
          {resultElement}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-230px)] min-h-[500px] bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs" id="chat-advisor-view">
      
      {/* Chat header */}
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-xs">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-xs text-gray-950 uppercase tracking-wider flex items-center gap-1.5">
              Asistencia Clínica Virtual
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </h3>
            <p className="text-[10px] text-gray-500 font-medium">Vecindario • Respuestas Clínicas Formativas</p>
          </div>
        </div>

        <button
          onClick={clearChatHistory}
          className="p-1 px-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
          title="Borrar chat"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Messages Feed Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50" id="chat-message-feed">
        {messages.map((m) => {
          const isModel = m.role === "model";
          return (
            <div 
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${isModel ? "mr-auto" : "ml-auto flex-row-reverse"}`}
            >
              <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${isModel ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-700"}`}>
                {isModel ? <Bot size={15} /> : <User size={15} />}
              </div>

              <div className={`p-4 rounded-2xl shadow-xs leading-normal ${isModel ? "bg-white border border-gray-100 text-gray-800 rounded-tl-none" : "bg-emerald-800 text-white rounded-tr-none"}`}>
                {isModel ? (
                  <div>
                    {formatText(m.content)}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-50 font-sans leading-relaxed whitespace-pre-wrap">{m.content}</p>
                )}
                
                <span className={`text-[9px] block text-right mt-1.5 font-medium ${isModel ? "text-gray-400" : "text-emerald-300"}`}>
                  {new Date(m.timestamp).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-7 h-7 bg-emerald-600 text-white rounded-lg flex items-center justify-center text-xs">
              <Bot size={15} />
            </div>
            <div className="p-4 bg-white border border-gray-100 rounded-2xl rounded-tl-none text-xs text-gray-600 space-y-2">
              <span className="font-semibold block uppercase tracking-wider text-[10px] text-emerald-700">Farmacia Analizando Consulta...</span>
              <div className="flex space-x-1.5 py-1 justify-start items-center">
                <span className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
            </div>
          </div>
        )}

        {/* Error notification */}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-800 text-xs flex items-start gap-2 max-w-lg mx-auto">
            <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="font-bold">Error de sincronización clínica</p>
              <p className="text-[11px] mt-0.5 text-rose-700">{errorMsg}</p>
              <button 
                onClick={() => handleSendMessage(messages[messages.length - 1]?.content || "")}
                className="underline text-[10px] font-bold text-rose-900 mt-1 cursor-pointer"
              >
                Reintentar enviar
              </button>
            </div>
          </div>
        )}

        <div ref={threadEndRef} />
      </div>

      {/* Suggested Questions Drawer */}
      {messages.length <= 2 && !loading && (
        <div className="px-5 py-3 border-t border-gray-100 bg-white shrink-0">
          <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider mb-2 flex items-center gap-1">
            <HelpCircle size={12} className="text-emerald-600" /> Consultas frecuentes sugeridas:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {SUGGESTIONS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s.query)}
                className="p-2 text-left bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 text-gray-700 hover:text-emerald-950 rounded-xl transition font-medium cursor-pointer flex justify-between items-center"
              >
                <span>{s.title}</span>
                <ChevronRight size={13} className="text-emerald-600 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input sender form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputMessage);
        }}
        className="px-5 py-4 border-t border-gray-100 bg-white flex gap-3 shrink-0"
        id="chat-advisor-sender-form"
      >
        <input 
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          disabled={loading}
          placeholder="Escriba su consulta médica o de dosificación aquí..."
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-xs bg-gray-50 focus:bg-white transition"
        />
        <button 
          type="submit"
          disabled={loading || !inputMessage.trim()}
          id="btn-send-message"
          className="p-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition disabled:opacity-45 disabled:pointer-events-none cursor-pointer text-xs font-bold leading-none flex items-center gap-1 shrink-0"
        >
          <span>Enviar</span>
          <Send size={13} />
        </button>
      </form>
    </div>
  );
}
