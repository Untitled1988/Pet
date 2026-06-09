interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// Low-dependency, highly robust client-side direct request wrapper
async function queryDirectDeepSeek(messages: DeepSeekMessage[], apiKey: string, temperature = 0.7): Promise<string> {
  const cleanKey = apiKey.trim();
  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${cleanKey}`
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
    throw new Error(`直连 DeepSeek API 报错 (HTTP ${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("DeepSeek 官方服务器未返回choices内容节点。");
  }
  return content;
}

/**
 * AI Chat Assist
 */
export async function callAiChat(message: string): Promise<string> {
  const directKey = localStorage.getItem("DEEPSEEK_DIRECT_API_KEY");
  if (directKey) {
    const systemInstruction = 
      "你是在养宠物管家PawManager的高级智能顾问（老陈的繁育/销售双料智脑助理）。\n" +
      "1. 务必以专业、亲切、客观、懂行（老陈的身份，繁育老手）的态度回答关于宠物护理、生产接生、疾病调理、犬粮配制等提问。\n" +
      "2. 回答要简明干练，结构分明，多用列表，突出重点，不做冗余科普。\n" +
      "3. 如果用户询问售卖成交、合同模板写微信等，直接生成高情商、吸引眼球的朋友圈或文案模板。";
    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: message }
    ];
    return await queryDirectDeepSeek(messages, directKey, 0.7);
  }

  // Fallback to Express backend proxy
  const response = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  if (!response.ok) {
    throw new Error(`连接大模型接口失败。如果您在 Vercel 静态托管平台，由于缺少后端，请先在菜单中输入您的 DeepSeek API Key 开启浏览器直连模式。`);
  }
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data.text;
}

/**
 * One-click WeChat & Xiaohongshu creator
 */
export async function callAiPostWriter(dogInfo: {
  dogName: string;
  breed: string;
  gender: string;
  age: string;
  weight: number;
  remarks: string;
  status: string;
}): Promise<string> {
  const directKey = localStorage.getItem("DEEPSEEK_DIRECT_API_KEY");
  if (directKey) {
    const systemInstruction = "你是一名经验丰富的宠物营销文案专家兼金牌销售人员。擅长为可爱的狗狗撰写有极强吸引力、转化率高并且有人情味的微信朋友圈与小红书爆款文案。";
    const prompt = `针对以下待售/待认领的狗狗，生成一篇极其吸引眼球、亲和力强、高热度的微信朋友圈宣传或小红书售卖文案。\n` +
      `狗狗名称: ${dogInfo.dogName}\n` +
      `品种: ${dogInfo.breed}\n` +
      `性别: ${dogInfo.gender}性\n` +
      `年龄/生日: ${dogInfo.age}\n` +
      `体重: ${dogInfo.weight} kg\n` +
      `日常性格/备注: ${dogInfo.remarks}\n` +
      `目前健康状态: ${dogInfo.status}\n\n` +
      `文案要求：\n` +
      `- 态度温暖且专业，写出狗狗的可爱与灵动，吸引真心爱犬的家长。\n` +
      `- 增加一些吸引眼球的标签(Hashtags)和精美的表情符合（狗狗、爱心、火爆等）。\n` +
      `- 字数控制在150-250字之间，格式排版清爽，有吸引力，最后保留一句软性互动的销售语（如：欢迎联系主理人老陈处上门看狗）。`;

    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: prompt }
    ];
    return await queryDirectDeepSeek(messages, directKey, 0.8);
  }

  const response = await fetch('/api/gemini/post-writer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dogInfo)
  });
  if (!response.ok) {
    throw new Error(`连接大模型接口失败。如果您在 Vercel 静态托管平台，由于缺少后端，请先在菜单中输入您的 DeepSeek API Key 开启浏览器直连模式。`);
  }
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data.text;
}

/**
 * Health Expert Plan Consultation
 */
export async function callAiHealthAdvisor(dogInfo: {
  name: string;
  breed: string;
  gender: string;
  age: string;
  weight: number;
  status: string;
  remarks: string;
  logs: any[];
}): Promise<string> {
  const directKey = localStorage.getItem("DEEPSEEK_DIRECT_API_KEY");
  if (directKey) {
    const logsText = dogInfo.logs && dogInfo.logs.length > 0
      ? dogInfo.logs.map((l: any) => `[${l.date}] ${l.type}: ${l.details} (记录人: ${l.doctor}, 场所: ${l.hospital})`).join("\n")
      : "暂无历史医疗或保健档案。";

    const systemInstruction = "你是一个深耕多年的高级执业兽医以及宠兽营养配比专家。提供给读者的意见应该高度凝练、直击要害。";
    const prompt = `请针对这只狗狗的生理指标和最近的健康/接种日志，提供一份150字以内的极简专业【AI 养护与异常评估建议】：\n\n` +
      `狗狗姓名: ${dogInfo.name}\n` +
      `品种: ${dogInfo.breed}\n` +
      `性别: ${dogInfo.gender}性\n` +
      `年龄: ${dogInfo.age}\n` +
      `体重: ${dogInfo.weight} kg\n` +
      `健康状态: ${dogInfo.status}\n` +
      `主要生理备注: ${dogInfo.remarks}\n\n` +
      `健康/接种历史：\n${logsText}\n\n` +
      `请输出三个明确板块（1. 生理状态异常初筛、2. 针对性特调食谱与保健配比、3. 预防与调护周忌）。不要多废话，语气严谨靠谱。`;

    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemInstruction },
      { role: "user", content: prompt }
    ];
    return await queryDirectDeepSeek(messages, directKey, 0.6);
  }

  const response = await fetch('/api/gemini/health-advisor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dogInfo)
  });
  if (!response.ok) {
    throw new Error(`连接大模型接口失败。如果您在 Vercel 静态托管平台，由于缺少后端，请先在菜单中输入您的 DeepSeek API Key 开启浏览器直连模式。`);
  }
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data.text;
}
