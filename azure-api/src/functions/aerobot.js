import { app } from "@azure/functions";
import { GoogleGenAI } from "@google/genai";

app.http("aerobot", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "aerobot",
  handler: async (request) => {
    try {
      const { message, history = [], mode = "general" } = await request.json();
      if (!message) return { status: 400, jsonBody: { error: "Message required" } };

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

      let model = "models/gemini-1.5-flash";
      const config = {
        systemInstruction:
          "You are AeroBot for AeroFind (aerofind.me). Help passengers track lost bags, locate airport lost-and-found desks, and check airline baggage rules. Sample reference 6E1234 is at Terminal 2, Lost & Found Desk B."
      };

      if (mode === "reasoning") {
        model = "models/gemini-1.5-pro";
      } else if (mode === "fast") {
        model = "models/gemini-1.5-flash-lite";
      } else if (mode === "search") {
        config.tools = [{ googleSearch: {} }];
      } else if (mode === "maps") {
        config.tools = [{ googleMaps: {} }];
      }

      const contents = [
        ...history.slice(-12).map((item) => ({
          role: item.role === "user" ? "user" : "model",
          parts: [{ text: item.text }]
        })),
        { role: "user", parts: [{ text: message }] }
      ];

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({ model, contents, config });
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = [];
      for (const chunk of chunks) {
        if (chunk.web?.uri) {
          sources.push({ title: chunk.web.title || chunk.web.uri, url: chunk.web.uri });
        }
        if (chunk.maps?.uri) {
          sources.push({ title: chunk.maps.title || "Open in Google Maps", url: chunk.maps.uri });
        }
      }

      return {
        status: 200,
        jsonBody: { reply: response.text || "No response generated.", sources, model }
      };
    } catch (error) {
      return { status: 500, jsonBody: { error: error.message || "AI request failed" } };
    }
  }
});
