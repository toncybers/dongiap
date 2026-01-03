
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getAIInterpretation(
  palaceName: string, 
  activity: string, 
  lunarDate: string,
  hourName: string,
  userZodiac: string,
  birthYear: number
) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Bạn là bậc thầy Dịch Lý và Thần Toán Lục Nhâm. Hãy phân tích quẻ này để tìm ra cơ hội "Đại Hỷ" (Niềm vui lớn) hoặc "Kim Giờ" (Thời điểm vàng):
      - Quẻ Lục Nhâm: "${palaceName}"
      - Sự việc: "${activity}"
      - Giờ: "${hourName}"
      - Ngày âm: ${lunarDate}
      - Tuổi gia chủ: ${userZodiac} (Sinh năm ${birthYear})

      Yêu cầu phân tích mang tính chiến lược cao:
      1. Khẳng định giá trị: Nếu quẻ là Đại An hoặc Tốc Hỷ, hãy nhấn mạnh đây là cơ hội hiếm có để bứt phá.
      2. Tương hợp thiên địa: Phân tích xem tuổi "${userZodiac}" có được hưởng trọn vẹn tinh hoa của giờ này không (xem xét Tam Hợp, Lục Hợp).
      3. Cảnh báo & Hóa giải: Nếu có xung khắc (Tứ Hành Xung), hãy đưa ra biện pháp "mềm mỏng hóa giải" để vẫn có thể thực hiện việc "${activity}" một cách an toàn.
      4. Chỉ số Cát Tường: Nếu điểm số >= 8, hãy coi đây là giờ "Đại Cát Đại Hỷ".

      Giọng văn: Uyên bác, khích lệ, mang đậm tính định hướng và hóa giải.
      
      Trả về dưới dạng JSON: { "analysis": string, "advice": string, "luckScore": number (1-10), "compatibility": string }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            advice: { type: Type.STRING },
            luckScore: { type: Type.NUMBER },
            compatibility: { type: Type.STRING, description: "Tóm tắt mức độ hợp tuổi: Đại Cát, Tuyệt vời, Khá, Xung khắc" }
          },
          required: ["analysis", "advice", "luckScore", "compatibility"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
