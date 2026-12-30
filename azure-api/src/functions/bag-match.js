import { app } from "@azure/functions";
import { GoogleGenAI, Type } from "@google/genai";

app.http("bag-match", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "bag-match",
  handler: async (request) => {
    try {
      const { imageBase64, mimeType = "image/jpeg", reference = "" } = await request.json();
      if (!imageBase64 || !reference) {
        return {
          status: 400,
          jsonBody: { error: "imageBase64 and reference are required" }
        };
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { inlineData: { data: imageBase64, mimeType } },
          `Inspect this luggage photo for reference ${reference}. Identify color, shell type, straps/tags, confidence (0-100), summary, and recommended next step.`
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchConfidence: { type: Type.INTEGER },
              detectedColorAndType: { type: Type.STRING },
              summary: { type: Type.STRING },
              recommendedNextStep: { type: Type.STRING }
            },
            required: [
              "matchConfidence",
              "detectedColorAndType",
              "summary",
              "recommendedNextStep"
            ]
          }
        }
      });

      return { status: 200, jsonBody: JSON.parse(response.text) };
    } catch (error) {
      return { status: 500, jsonBody: { error: error.message || "Photo analysis failed" } };
    }
  }
});
