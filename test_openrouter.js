// test_openrouter.js — Test OpenRouter API
require("dotenv").config();
const { generateReply } = require("./llm");

async function test() {
  console.log("OpenRouter Key starts with:", process.env.OPENROUTER_API_KEY ? process.env.OPENROUTER_API_KEY.substring(0, 12) + "..." : "MISSING!");
  console.log("Testing OpenRouter API...");
  const reply = await generateReply("Hello, how are you?");
  console.log("Reply:", reply);
}

test();
