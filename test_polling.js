// test_polling.js — Alternative to Webhooks
require("dotenv").config();
const https = require("https");
const { generateReply } = require("./llm");
const { sendReply } = require("./instagram");

const PAGE_ID = "111222333444555"; // We need the actual Page ID here.
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;

// Quick fetch helper
function fetchGraph(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "graph.facebook.com",
      path: `/v22.0/${path}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${PAGE_ACCESS_TOKEN}`,
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve(JSON.parse(data)));
    });
    req.on("error", reject);
    req.end();
  });
}

async function checkMessages() {
  console.log("Checking for messages...");
  try {
    // 1. Get Instagram ID
    const igRes = await fetchGraph(`me?fields=instagram_business_account`);
    if (!igRes.instagram_business_account) {
      console.log("No Instagram Business Account found.");
      return;
    }
    const igId = igRes.instagram_business_account.id;

    // 2. Get Conversations
    const convRes = await fetchGraph(`${igId}/conversations?platform=instagram`);
    console.log("Conversations:", JSON.stringify(convRes, null, 2));

    if (convRes.data && convRes.data.length > 0) {
      const convId = convRes.data[0].id;
      // 3. Get messages in the conversation
      const msgRes = await fetchGraph(`${convId}?fields=messages{id,message,from}`);
      console.log("Messages in latest conversation:", JSON.stringify(msgRes, null, 2));
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

checkMessages();
