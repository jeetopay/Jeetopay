
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (balance: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Given a wallet balance of ${balance} PKR, provide 2 short, professional financial tips for a Pakistani user. Keep it under 50 words total.`,
    });
    // Property access is correct: response.text
    return response.text || "Keep saving and investing for a brighter future with jeetoPay!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep saving and investing for a brighter future with jeetoPay!";
  }
};
