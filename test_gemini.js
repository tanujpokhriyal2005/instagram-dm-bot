// test_gemini.js — Test if Gemini API works
require("dotenv").config();
const { generateReply } = require("./llm");

async function test() {
  console.log("Gemini API Key starts with:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 8) + "..." : "MISSING!");
  console.log("Testing Gemini API...");
  const reply = await generateReply("Hello, how are you?");
  console.log("Reply:", reply);
}

test();
