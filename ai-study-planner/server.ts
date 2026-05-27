import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initialize Gemini AI client to prevent crash if key is temporarily missing on first boot
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

app.use(express.json());

// API: Health probe
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API: Generate Study Plan
app.post("/api/plan", async (req, res) => {
  try {
    const { exams, strengthsWeaknesses, preferences } = req.body;

    if (!exams || !Array.isArray(exams) || exams.length === 0) {
      res.status(400).json({ error: "Please provide at least one exam/subject." });
      return;
    }

    const client = getGeminiClient();

    const promptMessage = `
Generate a highly personalized study plan for a student preparing for exams.
Exams list:
${JSON.stringify(exams, null, 2)}

Strengths and weaknesses details:
"${strengthsWeaknesses || "None specified"}"

Study preferences:
${JSON.stringify(preferences, null, 2)}

Ensure the generated calendar/schedule specifically accommodates their weaknesses (e.g., if weak in Math formulas, suggest extra Math sessions focused on doing practical formulas and Feynman technique recall). Let sessions be split into manageable blocks with short breaks built in.
For subjects they procrastinate on, schedule concrete easy-to-start, low-friction topics at the beginning of active cycles to help overcome procrastination.
Ensure every session specifies a clear study technique (such as Active Recall, Pomodoro focus, past papers, Feynman technique).
Also provide 4 highly pragmatic, personalized study hacks/tips to address the student's procrastination.
`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction: "You are an elite academic productivity and anti-procrastination coach. You create masterfully customized timetables that align with human psychology, focused on spacing, memory retrieval, and minimizing friction for anxious or procrastinating students. Provide all responses dynamically in clean JSON conforming to the requested schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: "An encouraging, psychological brief analysis of how to approach this plan, addressing their weaknesses and procrastination angles."
            },
            dailySchedules: {
              type: Type.ARRAY,
              description: "Weekday study plan blocks customized to their exams and available hours.",
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING, description: "e.g., Monday, Tuesday" },
                  focusTimeTotal: { type: Type.INTEGER, description: "Total minutes of study scheduled for this day" },
                  sessions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        timeSlot: { type: Type.STRING, description: "e.g., 16:30 - 17:15" },
                        subject: { type: Type.STRING, description: "Name of the study subject" },
                        topic: { type: Type.STRING, description: "Action-oriented micro-topic to study" },
                        technique: { type: Type.STRING, description: "Study technique recommendation (e.g. Feynman summary, 25m Pomodoro retrieval, Mock testing)" },
                        duration: { type: Type.INTEGER, description: "Duration in minutes" }
                      },
                      required: ["timeSlot", "subject", "topic", "technique", "duration"]
                    }
                  }
                },
                required: ["day", "focusTimeTotal", "sessions"]
              }
            },
            tips: {
              type: Type.ARRAY,
              description: "4 personalized, highly effective bite-sized anti-procrastination study hacks tailored specially for their strengths or weaknesses.",
              items: { type: Type.STRING }
            }
          },
          required: ["overview", "dailySchedules", "tips"]
        }
      }
    });

    const bodyText = response.text || "{}";
    res.json(JSON.parse(bodyText.trim()));
  } catch (error: any) {
    console.error("Plan generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate study plan due to an internal server error." });
  }
});

// API: Actionable Coaching Intervention for Procrastination ("Buster Mode")
app.post("/api/coach-prompt", async (req, res) => {
  try {
    const { currentTask, reason } = req.body;
    const client = getGeminiClient();

    const promptMessage = `
The student is currently avoiding studying or procrastinating on: "${currentTask || "unspecified study session"}".
Their declared reason/feeling for procrastinating is: "${reason || "feeling overwhelmed or tired"}".

Generate a rapid, highly effective psychological intervention. It MUST include:
1. "intervention": An ultra-easy, zero-friction 2-minute 'micro-step' (e.g., 'Just write down 3 headers of the chapter on a scrap paper without reading' or 'Open your notebook and scribble a doodle of a brain').
2. "motivationText": A brief, highly compassionate, jargon-free coaching sentence that acknowledges user resistance and removes the burden of succeeding immediately.
`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction: "You are a warm, witty, and highly practical student psychological coach. You utilize CBT (Cognitive Behavioral Therapy) and behavioral activation techniques to dissolve academic resistance instantly.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intervention: { type: Type.STRING, description: "A concrete, zero-friction 2-minute physical micro-task to start immediately." },
            motivationText: { type: Type.STRING, description: "A warm, comforting, and supportive coaching sentence." }
          },
          required: ["intervention", "motivationText"]
        }
      }
    });

    const bodyText = response.text || "{}";
    res.json(JSON.parse(bodyText.trim()));
  } catch (error: any) {
    console.error("Coaching intervention error:", error);
    res.status(500).json({ error: error.message || "Failed to generate advice." });
  }
});

// Setup Vite Dev server or production static serving
async function buildApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Study Planner server loaded at http://localhost:${PORT}`);
  });
}

buildApp();
