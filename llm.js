// ============================================
//  llm.js — Hugging Face Inference API wrapper
// ============================================

const HF_API_TOKEN = process.env.HF_API_TOKEN;
const HF_MODEL = process.env.HF_MODEL || "HuggingFaceH4/zephyr-7b-beta";

const API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;

/**
 * Generate a reply using the Hugging Face Inference API.
 * @param {string} userMessage - The message received from the Instagram user.
 * @returns {Promise<string>} - The AI-generated reply text.
 */
async function generateReply(userMessage) {
  // Build a simple chat prompt
  const prompt = `<|system|>
You are a friendly and helpful Instagram assistant. Keep your replies short (1-3 sentences), casual, and helpful. Do not use markdown formatting. Do not mention that you are an AI unless directly asked.
</s>
<|user|>
${userMessage}
</s>
<|assistant|>
`;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 150,
          temperature: 0.7,
          top_p: 0.9,
          do_sample: true,
          return_full_text: false, // only return the generated part
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[LLM] HuggingFace API error (${response.status}):`, errorBody);

      // If model is loading (503), return a fallback
      if (response.status === 503) {
        return "Hey! Give me a moment, I'm just waking up 😊 Try messaging again in ~30 seconds!";
      }
      return "Sorry, I couldn't process that right now. Try again in a bit!";
    }

    const data = await response.json();

    // The API returns an array: [{ generated_text: "..." }]
    if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
      let reply = data[0].generated_text.trim();

      // Clean up: remove any leftover prompt tokens
      reply = reply.replace(/<\|.*?\|>/g, "").trim();

      // Safety: cap length for Instagram DM (1000 chars)
      if (reply.length > 1000) {
        reply = reply.substring(0, 997) + "...";
      }

      return reply || "Hey there! How can I help you? 😊";
    }

    console.error("[LLM] Unexpected response format:", JSON.stringify(data));
    return "Hey there! How can I help you? 😊";
  } catch (error) {
    console.error("[LLM] Error calling HuggingFace:", error.message);
    return "Oops, something went wrong on my end. Try again shortly!";
  }
}

module.exports = { generateReply };
