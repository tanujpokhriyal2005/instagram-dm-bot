// ============================================
//  llm.js — OpenRouter API wrapper (FREE)
// ============================================

const https = require("https");

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "openrouter/auto";

/**
 * Make an HTTPS POST request using Node built-in https module.
 */
function httpsPost(hostname, path, headers, body) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const options = {
      hostname: hostname,
      path: path,
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        resolve({ status: res.statusCode, body: data });
      });
    });

    req.on("error", (err) => reject(err));
    req.write(postData);
    req.end();
  });
}

/**
 * Generate a reply using OpenRouter API (free tier).
 * @param {string} userMessage - The message received from the Instagram user.
 * @returns {Promise<string>} - The AI-generated reply text.
 */
async function generateReply(userMessage) {
  const requestBody = {
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are a friendly and helpful Instagram assistant. Keep your replies short (1-3 sentences), casual, and helpful. Do not use markdown formatting. Do not mention that you are an AI unless directly asked.",
      },
      {
        role: "user",
        content: userMessage,
      },
    ],
    max_tokens: 150,
    temperature: 0.7,
  };

  try {
    const response = await httpsPost(
      "openrouter.ai",
      "/api/v1/chat/completions",
      {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      },
      requestBody
    );

    if (response.status !== 200) {
      console.error(`[LLM] OpenRouter API error (${response.status}):`, response.body);
      return "Sorry, I couldn't process that right now. Try again in a bit!";
    }

    const data = JSON.parse(response.body);

    // OpenRouter uses OpenAI-compatible format
    const text = data?.choices?.[0]?.message?.content;

    if (text) {
      let reply = text.trim();

      // Safety: cap length for Instagram DM (1000 chars)
      if (reply.length > 1000) {
        reply = reply.substring(0, 997) + "...";
      }

      return reply || "Hey there! How can I help you? 😊";
    }

    console.error("[LLM] Unexpected response format:", JSON.stringify(data));
    return "Hey there! How can I help you? 😊";
  } catch (error) {
    console.error("[LLM] Error calling OpenRouter:", error.message);
    return "Oops, something went wrong on my end. Try again shortly!";
  }
}

module.exports = { generateReply };
