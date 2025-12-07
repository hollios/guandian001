import { GoogleGenAI } from "@google/genai";
import { Article } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const geminiService = {
  async chatWithPdf(article: Article, history: {role: 'user' | 'model', text: string}[], newMessage: string) {
    try {
      const base64Data = await blobToBase64(article.fileBlob);

      // We use Gemini 2.5 Flash as it handles documents very efficiently
      const model = 'gemini-2.5-flash';

      // Construct the conversation history for the model
      const chat = ai.chats.create({
        model: model,
        config: {
            systemInstruction: `你是一个智能助手，正在分析一篇题为 "${article.title}" 的 PDF 文档。
            请根据提供的文档内容准确、客观地回答用户的问题。
            如果文档中不包含相关信息，请明确告知用户无法在文中找到。
            请始终使用中文回答，保持语气专业且乐于助人。`
        }
      });

      // Strategy: Send PDF inline with the user's prompt.
      const pdfPart = {
        inlineData: {
          mimeType: 'application/pdf',
          data: base64Data
        }
      };

      const textPart = {
        text: newMessage
      };

      const contents = [];
      
      // 1. Add History
      history.forEach(h => {
          contents.push({
              role: h.role,
              parts: [{ text: h.text }]
          });
      });

      // 2. Add Current User Message + PDF
      // We attach the PDF to the *latest* user message to ensure it's in context.
      contents.push({
          role: 'user',
          parts: [
              pdfPart, 
              textPart
          ]
      });

      const response = await ai.models.generateContent({
        model: model,
        contents: contents,
      });

      return response.text;

    } catch (error) {
      console.error("Gemini Error:", error);
      throw new Error("Failed to communicate with AI.");
    }
  }
};