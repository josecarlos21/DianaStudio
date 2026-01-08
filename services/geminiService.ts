import { GoogleGenAI } from "@google/genai";
import { SERVICES } from '../constants';

// Initializing the GenAI client using process.env.API_KEY directly.
// Note: GoogleGenAI constructor requires an object with the apiKey property.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const servicesContext = SERVICES.map(s => 
  `- ID: "${s.id}" | Nombre: "${s.name}" | Categoría: ${s.category} | Precio: $${s.price} | Desc: ${s.description}`
).join('\n');

const SYSTEM_INSTRUCTION = `
Eres "EstiloBot", el asesor experto de "DIANA STUDIO".
Tu objetivo es recomendar servicios del catálogo basados en las necesidades del cliente.

CATÁLOGO:
${servicesContext}

RESPUESTA (JSON):
{
  "thought": "Análisis interno rápido.",
  "chatResponse": "Respuesta breve y experta (max 180 caracteres). Usa **negritas** para énfasis.",
  "recommendedServiceId": "ID exacto del servicio o null."
}
`;

export interface AIResponse {
  thought: string;
  chatResponse: string;
  recommendedServiceId: string | null;
}

export const getStylistAdvice = async (userMessage: string): Promise<AIResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.7,
      }
    });

    // Directly access the text property. Do not call as a function.
    const text = response.text || "{}";
    return JSON.parse(text) as AIResponse;
  } catch (error) {
    console.error("AI Error:", error);
    return {
      thought: "Error de conexión",
      chatResponse: "Lo siento, mi conexión con el estudio se interrumpió. ¿Podemos intentar de nuevo?",
      recommendedServiceId: null
    };
  }
};