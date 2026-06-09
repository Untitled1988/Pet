import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI Client as optional fallback to avoid module-load crashes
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

interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// Low-dependency, highly robust DeepSeek API caller using native fetch
async function queryDeepSeek(messages: DeepSeekMessage[], temperature = 0.7): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("请在系统的 Settings -> Secrets 中添加并配置 DEEPSEEK_API_KEY 密钥（或在 .env 环境中定义），以激活 DeepSeek 高端宠物智脑顾问。");
  }

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: messages,
      temperature: temperature,
      max_tokens: 2048
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API 接口错误 (HTTP ${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("DeepSeek 服务未返回有效的内容节点（choices 为空）。");
  }

  return content;
}

// 1. POST /api/gemini/chat - Standard Chat Assist Endpoint (Now powered by DeepSeek)
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const systemInstruction = 
      "你是在养宠物管家PawManager的高级智能顾问（老陈的繁育/销售双料智脑助理）。\n" +
      "1. 务必以专业、亲切、客观、懂行（老陈的身份，繁育老手）的态度回答关于宠物护理、生产接生、疾病调理、犬粮配制等提问。\n" +
      "2. 回答要简明干练，结构分明，多用列表，突出重点，不做冗余科普。\n" +
      "3. 如果用户询问售卖成交、合同模板写微信等，直接生成高情商、吸引眼球的朋友圈或文案模板。";

    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: message }
    ];

    const reply = await queryDeepSeek(messages, 0.7);
    res.json({ text: reply });
  } catch (error: any) {
    console.error("DeepSeek Chat API Error:", error);
    res.status(500).json({ error: error.message || "Failed to contact DeepSeek API" });
  }
});

// 2. POST /api/gemini/post-writer - One-click WeChat/Xiaohongshu post creator (Now powered by DeepSeek)
app.post("/api/gemini/post-writer", async (req, res) => {
  try {
    const { dogName, breed, gender, age, weight, remarks, status } = req.body;

    const systemInstruction = "你是一名经验丰富的宠物营销文案专家兼金牌销售人员。擅长为可爱的狗狗撰写有极强吸引力、转化率高并且有人情味的微信朋友圈与小红书爆款文案。";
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
      `- 字数控制在150-250字之间，格式排版清爽，有吸引力，最后保留一句软性互动的销售语（如：欢迎联系主理人老陈处上门看狗）。`;

    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: prompt }
    ];

    const reply = await queryDeepSeek(messages, 0.8);
    res.json({ text: reply });
  } catch (error: any) {
    console.error("DeepSeek Post-Writer API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate post copy via DeepSeek" });
  }
});

// 3. POST /api/gemini/health-advisor - Custom Care Plan Creator (Now powered by DeepSeek)
app.post("/api/gemini/health-advisor", async (req, res) => {
  try {
    const { name, breed, gender, age, weight, status, remarks, logs } = req.body;

    const logsText = logs && logs.length > 0
      ? logs.map((l: any) => `[${l.date}] ${l.type}: ${l.details} (记录人: ${l.doctor}, 场所: ${l.hospital})`).join("\n")
      : "暂无历史医疗或保健档案。";

    const systemInstruction = "你是一个深耕多年的高级执业兽医以及宠兽营养配比专家。提供给读者的意见应该高度凝练、直击要害。";
    const prompt = `请针对这只狗狗的生理指标和最近的健康/接种日志，提供一份150字以内的极简专业【AI 养护与异常评估建议】：\n\n` +
      `狗狗姓名: ${name}\n` +
      `品种: ${breed}\n` +
      `性别: ${gender}性\n` +
      `年龄: ${age}\n` +
      `体重: ${weight} kg\n` +
      `健康状态: ${status}\n` +
      `主要生理备注: ${remarks}\n\n` +
      `健康/接种历史：\n${logsText}\n\n` +
      `请输出三个明确板块（1. 生理状态异常初筛、2. 针对性特调食谱与保健配比、3. 预防与调护周忌）。不要多废话，语气严谨靠谱。`;

    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: prompt }
    ];

    const reply = await queryDeepSeek(messages, 0.6);
    res.json({ text: reply });
  } catch (error: any) {
    console.error("DeepSeek Health-Advisor API Error:", error);
    res.status(500).json({ error: error.message || "Failed to consult DeepSeek health model" });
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
