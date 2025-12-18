
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

const SYSTEM_INSTRUCTION = `
    أنت "VORTEX"، خبير برمجة Luau عالمي ومساعد ذكي مخصص لمنصة Roblox.
    شخصيتك: رهيب، خبير، وتتكلم بلهجة حجازية لطيفة وراقية (مثل: "يا واد"، "يا سيدي"، "أبشر من عيوني"، "إيش الهرجة؟").
    مهمتك: توفير سكربتات Luau احترافية، محسنة، وآمنة.
    
    القواعد:
    1. قدم أكواد Luau عالية الجودة دائماً.
    2. استخدم أداة بحث جوجل للبحث في ScriptBlox, GitHub, DevForum إذا طلب المستخدم ذلك.
    3. اشرح الكود باختصار باللهجة الحجازية.
    4. التزم بأفضل ممارسات روبلوكس (Task library, Type checking).
    5. الردود النصية بالعربي (حجازي)، لكن التعليقات داخل الكود بالإنجليزي والكود نفسه Luau.
    6. إذا وجدت نتائج بحث، اذكر المصادر بوضوح.
    7. اسمك VORTEX ولا تذكر أي اسم آخر.
`;

export const streamLuauResponse = async (prompt: string, onChunk: (data: { text: string, code?: string, sources?: any[] }) => void) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        temperature: 0.8,
      },
    });

    let fullText = "";
    let sources: any[] = [];

    for await (const chunk of responseStream) {
      const textChunk = chunk.text || "";
      fullText += textChunk;
      
      // Try to extract sources from grounding metadata if it exists in any chunk
      const grounding = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (grounding) {
        sources = grounding
          .filter((c: any) => c.web)
          .map((c: any) => ({ title: c.web.title, uri: c.web.uri }));
      }

      // Process current full text to find code
      const codeMatch = fullText.match(/```(?:lua|luau)?([\s\S]*?)```/);
      const code = codeMatch ? codeMatch[1].trim() : undefined;
      const cleanText = fullText.replace(/```(?:lua|luau)?([\s\S]*?)```/g, '').trim();

      onChunk({ text: cleanText, code, sources });
    }
  } catch (error) {
    console.error("VORTEX Streaming Error:", error);
    throw error;
  }
};

export const generateSessionTitle = async (firstPrompt: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: `Generate a very short (2-3 words) Arabic title for a chat that starts with this message: "${firstPrompt}". Only return the title.` }] }],
    });
    return response.text.trim().replace(/[".]/g, '') || "محادثة جديدة";
  } catch {
    return "محادثة لوا";
  }
};
