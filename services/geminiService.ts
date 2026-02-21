
import { GoogleGenAI, Type } from "@google/genai";
import { Severity } from "../types";

// Using gemini-3-pro-preview for complex medical triage reasoning
export async function analyzeSeverity(symptoms: string, reportText?: string) {
  // Always create a new GoogleGenAI instance right before the call as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-pro-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze the following symptoms and optional medical report text to determine severity for triage. 
    Symptoms: ${symptoms}
    ${reportText ? `Report Content: ${reportText}` : ''}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          severity: {
            type: Type.STRING,
            description: "One of: Low, Medium, High, Emergency",
          },
          reasoning: {
            type: Type.STRING,
            description: "A brief medical reasoning for the severity level.",
          },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of home remedies or precautions.",
          },
          immediateActions: {
            type: Type.STRING,
            description: "Actions to take if the condition worsens.",
          },
        },
        required: ["severity", "reasoning", "suggestions", "immediateActions"],
      },
    },
  });

  try {
    // Access .text property directly as per guidelines
    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }
    return JSON.parse(text.trim());
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return {
      severity: Severity.MEDIUM,
      reasoning: "Analysis inconclusive. Defaulting to medium priority.",
      suggestions: ["Consult a doctor soon"],
      immediateActions: "Visit ER if symptoms persist."
    };
  }
}

export async function getChatResponse(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  // Always create a new GoogleGenAI instance right before the call as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';
  const chat = ai.chats.create({
    model,
    history,
    config: {
      systemInstruction: "You are PriorCare AI Assistant. Provide helpful healthcare advice but always include a disclaimer that you are not a doctor. Use the patient's context if provided.",
    },
  });

  const response = await chat.sendMessage({ message });
  // Access .text property directly as per guidelines
  return response.text || "I'm sorry, I couldn't generate a response.";
}
