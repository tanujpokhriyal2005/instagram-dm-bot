// check_env.js — Quick check if your .env values are set
require("dotenv").config();

console.log("--- Environment Check ---");
console.log("VERIFY_TOKEN:", process.env.VERIFY_TOKEN ? "SET" : "MISSING");
console.log("PAGE_ACCESS_TOKEN:", process.env.PAGE_ACCESS_TOKEN ? (process.env.PAGE_ACCESS_TOKEN.startsWith("EAA") ? "SET (looks valid)" : "SET (but doesn't start with EAA - might be wrong)") : "MISSING");
console.log("INSTAGRAM_ACCOUNT_ID:", process.env.INSTAGRAM_ACCOUNT_ID || "MISSING");
console.log("HF_API_TOKEN:", process.env.HF_API_TOKEN ? (process.env.HF_API_TOKEN.startsWith("hf_") ? "SET (looks valid)" : "SET (but doesn't start with hf_ - might be wrong)") : "MISSING");
console.log("HF_MODEL:", process.env.HF_MODEL || "MISSING");
console.log("-------------------------");
