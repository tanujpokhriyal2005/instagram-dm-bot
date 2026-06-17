// test_hf.js — Test if Hugging Face API works
require("dotenv").config();
const { generateReply } = require("./llm");

async function test() {
  console.log("Testing Hugging Face API...");
  console.log("Model:", process.env.HF_MODEL);
  const reply = await generateReply("Hello, how are you?");
  console.log("Reply:", reply);
}

test();
