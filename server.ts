import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI Client to avoid module-load crashes if key is initially absent
let aiClient: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "dummy_key",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. POST /api/gemini/chat - Standard Chat Assist Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const ai = getAiClient();
    
    // Construct formatting and contextual guidance
    const systemInstruction = 
      "你是在养宠物管家PawManager的高级智能顾问（老陈的繁育/销售双料智脑助理）。\n" +
      "1. 务必以专业、亲切、客观、懂行（老陈的身份，繁育老手）的态度回答关于宠物护理、生产接生、疾病调理、犬粮配制等提问。\n" +
      "2. 回答要简明干练，结构分明，多用列表，突出重点，不做冗余科普。\n" +
      "3. 如果用户询问售卖成交、合同模板写微信等，直接生成高情商、吸引眼球的朋友圈或文案模板。";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: error.message || "Failed to contact Gemini API" });
  }
});

// 2. POST /api/gemini/post-writer - One-click WeChat/Xiaohongshu post creator
app.post("/api/gemini/post-writer", async (req, res) => {
  try {
    const { dogName, breed, gender, age, weight, remarks, status } = req.body;

    const ai = getAiClient();
    const prompt = `针对以下待售/待认领的狗狗，生成一篇极其吸引眼球、亲和力强、高热度的微信朋友圈宣传或小红书售卖文案。\n` +
      `狗狗名称: ${dogName}\n` +
      `品种: ${breed}\n` +
      `性别: ${gender}性\n` +
      `年龄/生日: ${age}\n` +
      `体重: ${weight} kg\n` +
      `日常性格/备注: ${remarks}\n` +
      `目前健康状态: ${status}\n\n` +
      `文案要求：\n` +
      `- 态度温暖且专业，写出狗狗的可爱与灵动，吸引真心爱犬的家长。\n` +
      `- 增加一些吸引眼球的标签(Hashtags)和精美的表情符合（狗狗、爱心、火爆等）。\n` +
      `- 字数控制在150-250字之间，格式排版清爽，有吸引力，最后保留一句软性互动的销售语（如：欢迎主理人老陈处上门看狗）。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Post-Writer API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate post copy" });
  }
});

// 3. POST /api/gemini/health-advisor - Custom Care Plan Creator
app.post("/api/gemini/health-advisor", async (req, res) => {
  try {
    const { name, breed, gender, age, weight, status, remarks, logs } = req.body;

    const ai = getAiClient();
    const logsText = logs && logs.length > 0
      ? logs.map((l: any) => `[${l.date}] ${l.type}: ${l.details} (记录人: ${l.doctor}, 场所: ${l.hospital})`).join("\n")
      : "暂无历史医疗或保健档案。";

    const prompt = `你是高级动物营养师与资深繁育师。请针对这只狗狗的生理指标和最近的健康/接种日志，提供一份150字以内的极简专业【AI 养护与异常评估建议】：\n\n` +
      `狗狗姓名: ${name}\n` +
      `品种: ${breed}\n` +
      `性别: ${gender}性\n` +
      `年龄: ${age}\n` +
      `体重: ${weight} kg\n` +
      `状态状态: ${status}\n` +
      `主要生理备注: ${remarks}\n\n` +
      `健康/接种历史：\n${logsText}\n\n` +
      `请输出三个明确板块（1. 生理状态异常初筛、2. 针对性特调食谱与保健配比、3. 预防与调护周忌）。不要多废话，语气严谨靠谱。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.6,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Health-Advisor API Error:", error);
    res.status(500).json({ error: error.message || "Failed to consult health model" });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite live parsing
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production statics
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PawManager] Full-stack Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
