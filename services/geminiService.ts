
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cleanJsonString = (str: string): string => {
    return str.replace(/^```json\s*/, '').replace(/\s*```$/, '');
};

export const generateText = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating text:", error);
        throw new Error("No se pudo generar el texto. Por favor, inténtalo de nuevo.");
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const fullPrompt = `Genera una imagen ilustrativa, estilo animado y colorido para niños, basada en la siguiente descripción: ${prompt}`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts: [{ text: fullPrompt }] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);
        if (imagePart?.inlineData) {
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }
        throw new Error("No se encontró contenido de imagen en la respuesta.");
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("No se pudo generar la imagen. Por favor, inténtalo de nuevo.");
    }
};

export const generateStructuredContent = async <T,>(prompt: string): Promise<T> => {
    try {
        const responseText = await generateText(prompt);
        const jsonString = cleanJsonString(responseText);
        return JSON.parse(jsonString) as T;
    } catch (error) {
        console.error("Error parsing structured content:", error);
        throw new Error("No se pudo procesar la respuesta estructurada de la IA. Por favor, revisa el formato.");
    }
};
