import { app } from "@azure/functions";
import { GoogleGenAI } from "@google/genai";

app.http("live-token", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "live-token",
  handler: async () => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

      const ai = new GoogleGenAI({ apiKey });
      const expireTime = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      const token = await ai.authTokens.create({
        config: {
          uses: 1,
          expireTime,
          liveConnectConstraints: {
            model: "gemini-2.5-flash-native-audio-preview-12-2025",
            config: {
              responseModalities: ["AUDIO"],
              systemInstruction:
                "You are AeroFind Voice Concierge. Help passengers concisely with lost luggage, PNR tracking, and airport lost-and-found desks."
            }
          },
          httpOptions: { apiVersion: "v1alpha" }
        }
      });
      return { status: 200, jsonBody: { token: token.name } };
    } catch (error) {
      return { status: 500, jsonBody: { error: error.message || "Token creation failed" } };
    }
  }
});
