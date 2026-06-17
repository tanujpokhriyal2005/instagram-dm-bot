// ============================================
//  server.js — Main Express webhook server
// ============================================

// Load environment variables FIRST
require("dotenv").config();

const express = require("express");
const { generateReply } = require("./llm");
const { sendReply } = require("./instagram");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;

// Keep track of processed message IDs to avoid duplicate replies
const processedMessages = new Set();

// ─── GET /webhook — Verification (Meta pings this to verify your server) ───
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("[WEBHOOK] ✅ Verification successful!");
    return res.status(200).send(challenge);
  }

  console.warn("[WEBHOOK] ❌ Verification failed. Token mismatch.");
  return res.sendStatus(403);
});

// ─── POST /webhook — Receive incoming DM events ────────────────────────────
app.post("/webhook", async (req, res) => {
  const body = req.body;

  // Instagram webhook payloads have object = "instagram"
  if (body.object !== "instagram") {
    console.log("[WEBHOOK] Ignored non-Instagram event:", body.object);
    return res.sendStatus(404);
  }

  // Respond 200 immediately so Meta doesn't retry
  res.status(200).send("EVENT_RECEIVED");

  // Process each entry
  for (const entry of body.entry || []) {
    for (const messagingEvent of entry.messaging || []) {
      await handleMessage(messagingEvent);
    }
  }
});

/**
 * Handle a single incoming message event.
 */
async function handleMessage(event) {
  const senderId = event.sender?.id;
  const message = event.message;

  // Ignore if no message, or if it's an echo of our own reply
  if (!message || message.is_echo) {
    return;
  }

  // Ignore if we already processed this message (dedup)
  if (processedMessages.has(message.mid)) {
    return;
  }
  processedMessages.add(message.mid);

  // Clean up old message IDs (keep set from growing forever)
  if (processedMessages.size > 1000) {
    const first = processedMessages.values().next().value;
    processedMessages.delete(first);
  }

  // Ignore messages sent by our own account
  if (senderId === INSTAGRAM_ACCOUNT_ID) {
    return;
  }

  const userText = message.text;
  if (!userText) {
    console.log("[BOT] Received non-text message (sticker/image/etc), skipping.");
    return;
  }

  console.log(`[BOT] 📩 Message from ${senderId}: "${userText}"`);

  // Generate AI reply
  console.log("[BOT] 🤖 Generating reply...");
  const replyText = await generateReply(userText);
  console.log(`[BOT] 💬 Reply: "${replyText}"`);

  // Send reply back via Instagram
  await sendReply(senderId, replyText);
}

// ─── Health check endpoint ──────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("🤖 Instagram DM Bot is running!");
});

// ─── Start server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("=========================================");
  console.log("  🤖 Instagram DM Bot");
  console.log(`  🌐 Server running on port ${PORT}`);
  console.log(`  📡 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log("=========================================");
  console.log("");
  console.log("Next steps:");
  console.log("  1. Run ngrok:  ngrok http 3000");
  console.log("  2. Copy the https URL to Meta App Dashboard → Webhooks");
  console.log("  3. Send a DM to your Instagram account to test!");
  console.log("");

  // Validate env vars
  const missing = [];
  if (!VERIFY_TOKEN) missing.push("VERIFY_TOKEN");
  if (!process.env.PAGE_ACCESS_TOKEN) missing.push("PAGE_ACCESS_TOKEN");
  if (!INSTAGRAM_ACCOUNT_ID) missing.push("INSTAGRAM_ACCOUNT_ID");
  if (!process.env.OPENROUTER_API_KEY) missing.push("OPENROUTER_API_KEY");

  if (missing.length > 0) {
    console.warn("⚠️  WARNING: Missing environment variables:", missing.join(", "));
    console.warn("   → Fill them in your .env file before testing!\n");
  } else {
    console.log("✅ All environment variables loaded.\n");
  }
});
