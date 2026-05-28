import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lazy initialized GoogleGenAI instance
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Clinical Consultation API Route
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Mensajes inválidos o ausentes." });
      }

      if (!ai) {
        // Safe mock fallback mode when key is generic or unset, assuring the app runs perfectly
        const lastMessage = messages[messages.length - 1]?.content || "";
        const lowerMsg = lastMessage.toLowerCase();

        let reply = "";
        if (lowerMsg.includes("tensión") || lowerMsg.includes("presión")) {
          reply = `🩺 **Asistencia Clínica - Control de Tensión Arterial**\n\nHola. Para un correcto control de la tensión, te recordamos algunas pautas:\n1. Mantén reposo de **5 minutos** antes de la medición.\n2. No tomes café ni fumes en la hora previa.\n3. Si notas mareos o dolor de cabeza persistente, ponte en contacto con tu médico.\n\n⚠️ *Aviso: Este es un simulador clínico formativo. Configura tu GEMINI_API_KEY en AI Studio (Secrets) para habilitar consultas diagnósticas personalizadas de IA de manera ilimitada en Vecindario.*`;
        } else if (lowerMsg.includes("glucosa" ) || lowerMsg.includes("azúcar" ) || lowerMsg.includes("diabetes")) {
          reply = `🩸 **Asistencia Clínica - Preparación de Glucosa**\n\nHola. El control glucémico se realiza idealmente en ayunas de al menos 8 horas. Anota tus registros en el Planificador Digital de nuestra web para compartirlos con el farmacéutico en tu cita presencial en Vecindario.\n\n⚠️ *Aviso: Este es un simulador clínico formativo. Configura tu GEMINI_API_KEY en AI Studio (Secrets) para habilitar consultas de IA.*`;
        } else {
          reply = `🌿 **Asistente Farmacéutico Clínico de Vecindario**\n\nHe recibido tu consulta sobre: "${lastMessage}".\n\nNuestra farmacia física en Vecindario (Gran Canaria) está totalmente digitalizada para ayudarte a planificar tu medicación diaria y gestionar tus recetas médicas de forma cómoda.\n\n🩺 **Consejo del día**: Recuerda tomar tus medicaciones crónicas siempre a la misma hora para mantener la estabilidad fisiológica.\n\n⚠️ *Aviso: Este es un simulador clínico formativo. Por favor, añade una GEMINI_API_KEY válida para activar la respuesta clínica interactiva en tiempo real.*`;
        }

        return res.json({ content: reply });
      }

      // Format messages into Gemini role structure
      const contents = messages.map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

      const systemInstruction = `Eres un Asistente Farmacéutico Clínico experto y empático de la "Farmacia Clínica Vecindario", ubicada en el núcleo de Vecindario (Gran Canaria, España).
Tu propósito exclusivo es ayudar a los pacientes a comprender sus pautas de salud, uso y dosificación de medicamentos prescritos, consejos para dolencias menores (picaduras, resfriados comunes, acidez gástrica, dolores leves), preparación óptima para sus cribados y análisis clínicos (tensión arterial, hemoglobina, colesterol, glucemia) e información general de bienestar cardiovascular y preventivo.

REGLAS CRÍTICAS DE CONTEXTO CLÍNICO:
1. Respuestas basadas en guías de salud y farmacología comunitaria vigentes en España.
2. Añade SIEMPRE un descargo de responsabilidad breve indicando claramente que esta información asistida por IA es orientativa y educativa, y que de ninguna manera sustituye el diagnóstico directo del médico de cabecera en el Centro de Salud de Vecindario ni el consejo del farmacéutico presencial de guardia.
3. El tono debe ser profesional, tranquilizador, riguroso pero accesible, claro y muy empático. Habla en español de España de manera natural.
4. Usa formato Markdown con listas numeradas/viñetas estructuradas y negritas de manera limpia, facilitando la lectura a pacientes de todas las edades, incluyendo adultos mayores.
5. Puedes orientar sobre la ubicación de la farmacia o sobre cómo reservar citas de cribado presencial a través de la pestaña de reservas de este portal web.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ content: response.text || "" });
    } catch (err: any) {
      console.error("Gemini server error:", err);
      res.status(500).json({
        error: "Error del servidor al procesar la consulta de salud guiada por IA.",
        details: err?.message || "",
      });
    }
  });

  // Serve static assets / Vite setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
