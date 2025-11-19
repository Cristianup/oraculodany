import { GoogleGenAI } from "@google/genai";

// Helper to safely get the API key. 
// Note: In a real production app, we'd safeguard this better or use a backend proxy.
// For this specific prompt requirement, we access process.env.API_KEY directly.
const getApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

export const generateCardInterpretation = async (title: string, lyrics: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Chave de API não encontrada. Por favor, verifique a configuração.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Você é um oráculo místico e sábio. 
    Eu tenho uma carta de oráculo baseada em uma música.
    
    Título da Música: "${title}"
    Letra:
    "${lyrics}"
    
    Por favor, escreva um texto complementar curto, profundo e inspirador (máximo de 3 parágrafos) interpretando essa letra como uma mensagem espiritual ou conselho para quem tirou essa carta. Use uma linguagem acolhedora, mística e em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar a interpretação no momento.";
  } catch (error) {
    console.error("Erro ao chamar Gemini API:", error);
    throw new Error("Falha ao gerar interpretação. Tente novamente.");
  }
};
