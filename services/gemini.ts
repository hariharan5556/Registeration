import { GoogleGenAI } from "@google/genai";
import { StudentRegistration } from "../types";

// Check if API key is available
const isGeminiAvailable = !!process.env.API_KEY;

export const generateRegistrationReport = async (registrations: StudentRegistration[]): Promise<string> => {
  if (!isGeminiAvailable) {
    return "AI insights are unavailable. Please configure the API_KEY.";
  }

  if (registrations.length === 0) {
    return "No registrations available to analyze.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Serialize data for the model (simplified to save tokens)
    const dataSummary = registrations.map(r => ({
      team: r.teamName,
      college: r.collegeName,
      event: r.participatingIn,
      participants: `${r.participant1.name}, ${r.participant2.name}`,
      status: r.status,
      submitted: new Date(r.submittedAt).toLocaleDateString()
    }));

    const prompt = `
      Analyze the following team registration data for the event and provide a concise, professional summary report.
      
      Data:
      ${JSON.stringify(dataSummary, null, 2)}
      
      Please include:
      1. Total team count.
      2. Distribution of teams by Event.
      3. Which colleges have the most participation.
      4. Any notable trends (e.g., submission dates).
      5. A brief recommendation for the event organizers based on this data.
      
      Format the response in clear Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate report.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while generating the report. Please try again later.";
  }
};