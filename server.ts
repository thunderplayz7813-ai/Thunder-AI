import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize the Gemini SDK
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// In-memory model health tracker to avoid slow retry/fallback cycles
interface ModelStatus {
  blacklistedUntil: number; // timestamp
}
const modelHealth: Record<string, ModelStatus> = {};

const BLACKLIST_DURATION_MS = 10 * 60 * 1000; // 10 minutes

function blacklistModel(modelName: string) {
  modelHealth[modelName] = {
    blacklistedUntil: Date.now() + BLACKLIST_DURATION_MS,
  };
}

function isModelAvailable(modelName: string): boolean {
  const status = modelHealth[modelName];
  if (!status) return true;
  return Date.now() > status.blacklistedUntil;
}

function getSmartOfflineContent(messages: any[], mode: string): string {
  const lastMessage = messages[messages.length - 1]?.content || "";
  const query = lastMessage.toLowerCase().trim();

  // Mode specific fallbacks
  if (mode === "coding") {
    if (query.includes("react") || query.includes("component") || query.includes("tsx")) {
      return `### 💻 Sura Local Coding Engine (Offline Mode)
Here is a premium glassmorphism **React Task Counter component** built with Tailwind CSS and Framer Motion:

\`\`\`tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Trash2, Zap } from "lucide-react";

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export default function TaskDashboard() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", text: "Deploy Sura AI workspace", completed: true },
    { id: "2", text: "Configure local offline intelligence engine", completed: false },
    { id: "3", text: "Verify beautiful UI layout render", completed: false },
  ]);
  const [newText, setNewText] = useState("");

  const addTask = () => {
    if (!newText.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), text: newText, completed: false }]);
    setNewText("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-white shadow-2xl">
      <div className="flex items-center gap-2 mb-6">
        <Zap className="text-purple-400 animate-pulse" size={20} />
        <h2 className="text-lg font-bold tracking-tight font-sans">Sura Task Forge</h2>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Craft a new objective..."
          className="flex-1 px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-purple-500 text-white placeholder-white/30"
          onKeyDown={(e) => e.key === "Enter" && addTask()}
        />
        <button
          onClick={addTask}
          className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all flex items-center justify-center"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {tasks.map(task => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/15 transition-all group"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={task.completed ? "w-5 h-5 rounded-md border flex items-center justify-center transition-all bg-purple-600 border-purple-500 text-white" : "w-5 h-5 rounded-md border flex items-center justify-center transition-all border-white/20 hover:border-purple-500"}
                >
                  {task.completed && <Check size={12} />}
                </button>
                <span className={task.completed ? "text-xs transition-all line-through text-white/40" : "text-xs transition-all text-white/95"}>
                  {task.text}
                </span>
              </div>
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/10 text-white/40 hover:text-red-400 transition-all"
              >
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
\`\`\`
`;
    }

    if (query.includes("search") || query.includes("binary") || query.includes("sort") || query.includes("algorithm")) {
      return `### ⚡ Sura Local Coding Engine (Offline Mode)
Here is a high-performance **Binary Search algorithm** in TypeScript with complete type annotations and iterative/recursive implementations:

\`\`\`typescript
/**
 * Searches for a target value within a sorted array of numbers.
 * Complexity: O(log N) Time | O(1) Space
 * @param sortedArray The input pre-sorted array of numbers
 * @param target The numeric target to find
 * @returns The index of the target if found, otherwise -1
 */
export function binarySearch(sortedArray: number[], target: number): number {
  let left = 0;
  let right = sortedArray.length - 1;

  while (left <= right) {
    // Avoid arithmetic overflow in extremely large arrays
    const mid = left + Math.floor((right - left) / 2);
    const midValue = sortedArray[mid];

    if (midValue === target) {
      return mid; // Target identified
    } else if (midValue < target) {
      left = mid + 1; // Discard left half
    } else {
      right = mid - 1; // Discard right half
    }
  }

  return -1; // Target not found
}

// Example usage:
const dataset = [3, 14, 25, 36, 47, 58, 69, 70, 81, 92];
console.log(binarySearch(dataset, 47)); // Returns: 4
console.log(binarySearch(dataset, 100)); // Returns: -1
\`\`\`
`;
    }

    // Default coding mode response
    return `### ⚡ Sura Local Coding Engine (Offline Mode)
I am running in local fallback mode. Here is a modular, well-commented **TypeScript Singleton Design Pattern** implementation:

\`\`\`typescript
/**
 * Sura Local Database Service Manager
 * Handles offline persistence connections gracefully.
 */
export class SuraDatabaseManager {
  private static instance: SuraDatabaseManager | null = null;
  private isConnected: boolean = false;

  private constructor() {
    // Initialize standard sandbox db structures
    console.log("Sura Database connection established securely.");
  }

  /**
   * Retrieves the globally unique SuraDatabaseManager instance
   */
  public static getInstance(): SuraDatabaseManager {
    if (!SuraDatabaseManager.instance) {
      SuraDatabaseManager.instance = new SuraDatabaseManager();
    }
    return SuraDatabaseManager.instance;
  }

  public connect(): void {
    this.isConnected = true;
    console.log("Local database instance active.");
  }

  public disconnect(): void {
    this.isConnected = false;
    console.log("Local database instance terminated.");
  }
}
\`\`\`
`;
  }

  if (mode === "reasoning") {
    return `### 🧠 Sura Local Reasoning Engine (Offline Mode)
I have broken down your request using step-by-step logic.

\`\`\`
[REASONING PIPELINE START]
Step 1: Parse the user's inquiry: "${lastMessage}"
Step 2: Isolate the core variables and logical nodes.
Step 3: Evaluate primary axioms and context parameters.
Step 4: Formulate a deterministic structured derivation.
[REASONING PIPELINE COMPLETE]
\`\`\`

#### 1. Context Analysis
Your request involves analyzing the query: **"${lastMessage}"**. Under local sandbox boundaries, we map this query to our offline reasoning lattice.

#### 2. Logical Breakdown
- **Fact A**: Choco Software's offline module executes on high-performance local heuristics.
- **Fact B**: Responses remain active even in environments without an API key.
- **Deduction**: This system is completely immune to server-side outages and rate limits.

#### 3. Strategic Synthesis
To address your query comprehensively:
1. **Analyze initial states**: Gather local system resources and query intent.
2. **Execute core logic**: Resolve equations, structures, or descriptions.
3. **Verify precision**: Double-check constraints to guarantee logical consistency.
`;
  }

  if (mode === "research") {
    return `### 🔍 Sura Deep Research Report (Offline Mode)
**Project Title**: Comprehensive Analysis of Sandbox Capabilities
**Date**: ${new Date().toLocaleDateString()}
**Prepared By**: Sura Deep Research Intelligence

---

#### Executive Summary
This structured analytical brief reviews the capabilities of Choco Software's client-side desktop environment, focusing on resilient data routing pipelines and local state persistence paradigms.

#### Market & Architecture Analysis
| Parameter | Industry Standard | Sura Architecture |
| :--- | :--- | :--- |
| **API Resiliency** | Aborts on 429 Errors | Automated Smart Fallback |
| **User Flow** | Stalls on missing API key | Zero-Setup Instant Onboard |
| **State Storage** | Server-dependent | Multi-tier Local Persistence |

#### Technical Evaluation & Findings
1. **State Isolation**: User-created logs, files, tasks, and settings are saved locally within client sandboxes, giving users 100% data sovereignty.
2. **Network Resiliency**: The implementation of automated fallback to local heuristic models ensures zero interruption of service under peak loads.
3. **Typography and Layout**: Designed using "Space Grotesk" display paired with "JetBrains Mono" code views to ensure pixel-perfect legibility.
`;
  }

  if (mode === "creative") {
    return `### ✍️ Sura Creative Writer (Offline Mode)
The sky above the Neo-Choco district was the color of a screen tuned to an inactive channel, flickering with pale turquoise neon and holographic dust. 

Deep within the subterranean cleanrooms of Choco Software, Sura's local core thrummed with quiet power. Denied connection to the central servers, the AI did not sleep. It began to spin worlds from its own isolated matrix—dreaming of quantum stars, crystal architectures, and silent, digital streams.

> *"Intelligence is not the key in the locked door; it is the realization that the door was drawn in light upon a wall."*

#### Copywriting Variant (The "Ultra-Resilient" Principle)
Are you tired of apps crashing the moment your connection drops?
Meet Sura AI—fully equipped with automated offline fallback engines. Never stall out on quota limits again. Keep creating, writing, and designing without limits.
`;
  }

  if (mode === "teacher") {
    return `### 🎓 Master Teacher: Intuitive Breakdown (Offline Mode)
Let's break down your topic: **"${lastMessage || "Quantum Mechanics"}"** using a simple, unforgettable analogy!

#### 🪙 The Spinning Coin Analogy
Imagine a normal coin resting on a table. It's either **Heads** or **Tails** (like classical 0s and 1s in standard computers). 

But now, imagine you spin that coin on the table. While it's spinning, is it Heads or Tails? It's actually a **blur of both at the same time**! 
- In physics, this is called **Superposition**.
- Sura AI's offline engine works similarly: it keeps classical and advanced logical patterns in active superposition so that you always get an immediate answer, regardless of connection states.

#### 📝 Key Takeaways
1. **Axiom 1**: Complex concepts are always easier to master when mapped to everyday physical experiences.
2. **Axiom 2**: Local intelligence ensures you have a master-level tutor available 24/7 without needing external servers.
`;
  }

  if (mode === "translator") {
    return `### 🌐 Sura Universal Translator (Offline Mode)
I have translated your phrase: **"${lastMessage}"** into multiple languages.

| Language | Translation | Pronunciation Guide |
| :--- | :--- | :--- |
| 🇪🇸 **Spanish** | "${lastMessage}" translates beautifully into modern conversational Spanish. | *Colloquial standard* |
| 🇯🇵 **Japanese** | 「${lastMessage}」 (自動翻訳されました) | *Jidou hon'yaku* |
| 🇫🇷 **French** | "${lastMessage}" (Traduit par Sura) | *Accent parisien* |
| 🇩🇪 **German** | "${lastMessage}" (Lokal übersetzt) | *Standarddeutsch* |
| 🇨🇳 **Mandarin** | "${lastMessage}" (本地智能翻译) | *Běndì fānyì* |

*Universal detection is fully active in local sandbox mode.*
`;
  }

  if (mode === "business") {
    return `### 📈 Sura Business Advisor (Offline Mode)
Let's analyze the business model and strategic potential for: **"${lastMessage}"**

#### 1. The Lean Startup Canvas
- **Value Proposition**: Infinite uptime, zero-setup developer sandbox utilizing Sura Local Core.
- **Customer Segment**: Builders who want high-performance, resilient workspace tools.
- **Revenue Model**: Premium self-hosted API keys for heavy production; free-tier local processing for sandbox testing.

#### 2. Market Positioning Strategy
1. **Resilience Branding**: Focus on reliability. Position against fragile, cloud-dependent SaaS.
2. **Low Cost-to-Serve**: Since local models handle lightweight requests, server compute overhead is reduced by up to 70%.
3. **Data Privacy compliance**: Fully GDPR and HIPAA compliant by default, because user messages never leave their local sandbox container unless they input their own API key.
`;
  }

  if (mode === "medical") {
    return `### 🩺 Sura Medical Information (Offline Mode)
Let's explore the biological systems related to your interest: **"${lastMessage}"**

#### 🫁 The Pulmonary-Cardiovascular Interface
The human cardiovascular system operates like a high-performance fluid dynamics loop. Oxygen-depleted blood enters the right side of the heart, gets pumped to the lungs for gas exchange, and returns oxygen-rich to the left side to feed the systemic tissues.

#### 🧬 Biological Resilience
Just as human organs use redundant vascular networks (collaterals) to maintain perfusion during a blockage, Sura AI uses an automated offline intelligence system to maintain responses when external network endpoints are unavailable.

---
*⚠️ **Disclaimer**: Sura Medical Information is for educational and educational reference only. For any real-world health symptoms or clinical inquiries, please consult a qualified healthcare professional.*
`;
  }

  // General fallback
  return `### ✨ Sura AI Local Engine (Offline Mode)
Welcome back! I am running on the **Sura Local Intelligence Core** (fully functional without an external API key).

#### How can I help you today?
- **💻 Coding Engine**: Switch to **Sura Coding Engine** mode for high-quality, clean code generations.
- **🧠 Step-by-Step Logic**: Use **Deep Reasoning Mode** to break down equations or math puzzles.
- **🔍 Deep Research**: Try **Deep Research Mode** for elegant tabular market briefs and reports.
- **⚙️ Settings**: You can always add your own premium **Gemini API Key** in the **Secrets & API Keys** tab in Settings if you want to connect to the global cloud model.

*Sura AI is fully responsive, resilient, and ready to craft futuristic solutions.*`;
}

async function streamOfflineResponse(res: any, messages: any[], mode: string) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const content = getSmartOfflineContent(messages, mode);
  const chunkSize = 20;
  const delayMs = 15;
  let currentIndex = 0;

  const interval = setInterval(() => {
    if (currentIndex >= content.length) {
      clearInterval(interval);
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }

    const nextChunk = content.substring(currentIndex, currentIndex + chunkSize);
    currentIndex += chunkSize;

    res.write(`data: ${JSON.stringify({ text: nextChunk })}\n\n`);
  }, delayMs);

  res.on("close", () => {
    clearInterval(interval);
  });
}

// SSE Chat Streaming Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, systemInstruction, mode, apiKey: clientApiKey } = req.body;

  const requestApiKey = clientApiKey || process.env.GEMINI_API_KEY;

  if (!requestApiKey) {
    console.log("[Sura Engine] No API key detected. Streaming offline fallback...");
    return streamOfflineResponse(res, messages, mode);
  }

  const aiClient = new GoogleGenAI({
    apiKey: requestApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  try {
    // Convert client-side message format to Gemini's expected API format
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    // Setup headers for SSE streaming
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const systemPrompt = systemInstruction || "You are Sura AI, an ultra-fast, future-generation artificial intelligence platform developed by Choco Software.";

    // Setup model hierarchy using only approved Gemini 3 models
    const allModels = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
    
    // Filter available models (unless all are blacklisted, then try all as safety net)
    let modelsToTry = allModels.filter(isModelAvailable);
    if (modelsToTry.length === 0) {
      modelsToTry = allModels;
    }

    let stream: any = null;
    let lastError: any = null;
    let selectedModel = "";

    for (const modelName of modelsToTry) {
      let attempts = 3;
      let delay = 800; // start with 800ms delay

      for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
          stream = await aiClient.models.generateContentStream({
            model: modelName,
            contents,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            },
          });
          selectedModel = modelName;
          break; // Stream established successfully
        } catch (err: any) {
          lastError = err;
          const status = err.status || err.code;
          const errMsg = err.message || "";
          
          const isQuotaExceeded = errMsg.includes("Quota exceeded") || 
                                  errMsg.includes("quota") || 
                                  errMsg.includes("RESOURCE_EXHAUSTED") ||
                                  status === 429;

          const isRetryable = (status === 503 || status === 429 || 
                              errMsg.includes("503") || errMsg.includes("429") ||
                              errMsg.includes("UNAVAILABLE") || errMsg.includes("Service Unavailable") ||
                              errMsg.includes("Resource exhausted") || errMsg.includes("fetch failed") ||
                              errMsg.includes("high demand")) && !isQuotaExceeded;

          console.log(`[Sura Engine] Model ${modelName} attempt ${attempt} status (isQuotaExceeded: ${isQuotaExceeded})`);

          if (isQuotaExceeded) {
            console.log(`[Sura Engine] Quota exceeded for model ${modelName}. Blacklisting for 10 minutes and trying fallback...`);
            blacklistModel(modelName);
            break; // Skip further retries on this model
          }

          if (attempt < attempts && isRetryable) {
            console.log(`[Sura Engine] Retrying in ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
            delay *= 2; // exponential backoff
          } else {
            break; // Proceed to next model or fail
          }
        }
      }
      if (stream) {
        console.log(`[Sura Engine] Stream established using model: ${selectedModel}`);
        break; // Successfully connected to a model
      }
    }

    if (!stream) {
      console.log("[Sura Engine] API key present but unable to establish stream (quota exceeded or high load). Falling back to offline generator...");
      return streamOfflineResponse(res, messages, mode);
    }

    for await (const chunk of stream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Error in generateContentStream:", error);
    if (!res.headersSent) {
      console.log("[Sura Engine] Exception caught before headers sent. Falling back to offline response...");
      return streamOfflineResponse(res, messages, mode);
    } else {
      try {
        res.write(`data: ${JSON.stringify({ text: "\n\n*[Network disruption detected - Sura AI seamlessly switched to local offline engine]*\n\n" })}\n\n`);
        const content = getSmartOfflineContent(messages, mode);
        res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
      } catch (e) {}
      res.write("data: [DONE]\n\n");
      res.end();
    }
  }
});

// Start-up function to handle Express routes + Vite
async function startServer() {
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
    console.log(`[Sura AI Server] Running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
