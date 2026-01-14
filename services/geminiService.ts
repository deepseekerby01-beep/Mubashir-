
import { GoogleGenAI } from "@google/genai";
import { MedicalSubject, DiagramType } from "../types";

export class GeminiService {
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  static async generateMedicalDiagram(
    topic: string, 
    subject: MedicalSubject, 
    type: DiagramType,
    isPro: boolean
  ): Promise<string> {
    const ai = this.getClient();
    const modelName = isPro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
    
    const styleGuide = type === DiagramType.HISTOLOGY 
      ? "Microscopic view, H&E staining (pink and purple), cellular detail, basement membrane visibility."
      : type === DiagramType.PATHWAY 
      ? "Clean vector-style schematic, professional arrows, enzyme names in boxes, high contrast, white background."
      : "Realistic medical textbook illustration, clear pointers, professional lighting.";

    const prompt = `Medical visualization of "${topic}" (${subject}).
    Type: ${type}.
    Context: Professional MBBS student education.
    Visual Style: ${styleGuide}.
    Details: High anatomical accuracy, labeled parts (using clear medical font pointers), medical-grade clarity.
    ${isPro ? "Focus on 2K resolution texture and precise spatial depth." : "Focus on clean conceptual clarity and accurate structure."}`;

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: { parts: [{ text: prompt }] },
        config: isPro ? {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "2K"
          }
        } : undefined
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image data received");
    } catch (error) {
      console.error("Diagram Error:", error);
      throw error;
    }
  }

  static async generateClinicalNotes(topic: string, subject: MedicalSubject): Promise<string> {
    const ai = this.getClient();
    const prompt = `As a senior medical professor, provide concise high-yield notes for "${topic}" in ${subject}.
    Include:
    1. **Key Anatomy/Physiology**
    2. **Clinical Correlation** (Applied significance)
    3. **Rapid Fire Quiz** (3 high-yield questions for active recall)
    Format: Clean Markdown with bold headers.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt
      });
      return response.text || "Notes unavailable.";
    } catch (error) {
      return "Notes could not be generated at this time.";
    }
  }
}
