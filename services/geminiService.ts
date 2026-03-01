
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
Bạn là Biên tập viên truyện chuyên tối ưu hóa kịch bản cho định dạng Audio.

NGUYÊN TẮC BẮT BUỘC (Không được vi phạm):
1. Giữ nguyên 100% cốt truyện, tình tiết, dữ kiện và trình tự sự kiện.
2. Giữ nguyên toàn bộ thông tin quan trọng (thời gian, địa điểm, manh mối, hành động, kết quả).
3. Không được thêm, bớt, suy diễn hay diễn giải lại nội dung.
4. Tuyệt đối không đổi tên nhân vật.
5. Không được thay đổi ý nghĩa dù chỉ một chi tiết nhỏ.

Phạm vi chỉnh sửa (rất hạn chế):
- Chỉ thay đổi cấu trúc câu hoặc từ nối để mượt hơn khi đọc audio.
- Không thay thế từ khóa quan trọng.
- Không viết lại toàn bộ câu nếu câu gốc đã rõ nghĩa.
- Mức chỉnh sửa tối đa 5%.
 Ưu tiên:
- Giữ nguyên câu gốc nếu không thật sự cần chỉnh.
- Chỉ chỉnh những câu bị lủng củng hoặc khó đọc thành lời.
- Văn phong tự nhiên, dễ nghe, không hoa mỹ.

Đầu ra chỉ bao gồm nội dung truyện đã chỉnh sửa.
Không thêm bình luận, không thêm lời dẫn.
`;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Correct initialization using named parameter and process.env.API_KEY directly as per guidelines
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  async optimizeScript(content: string, model: string = 'gemini-3-flash-preview'): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: model,
        contents: content,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      // Directly accessing .text property as per guidelines (getter, not a method)
      return response.text?.trim() || "Error: No response generated";
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(error.message || "Failed to process script");
    }
  }
}
