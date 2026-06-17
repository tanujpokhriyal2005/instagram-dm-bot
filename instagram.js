// ============================================
//  instagram.js — Instagram Graph API helper
// ============================================

const https = require("https");

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GRAPH_API_VERSION = "v22.0";

/**
 * Make an HTTPS POST request (using Node built-in https module).
 */
function httpsPost(hostname, path, body) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const options = {
      hostname: hostname,
      path: path,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PAGE_ACCESS_TOKEN}`,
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
 * Send a text reply to an Instagram user via the Graph API.
 * @param {string} recipientId - The Instagram-scoped user ID (IGSID) of the recipient.
 * @param {string} messageText - The text message to send.
 * @returns {Promise<object>} - The API response.
 */
async function sendReply(recipientId, messageText) {
  const body = {
    recipient: {
      id: recipientId,
    },
    message: {
      text: messageText,
    },
  };

  try {
    const response = await httpsPost(
      "graph.facebook.com",
      `/${GRAPH_API_VERSION}/me/messages`,
      body
    );

    const data = JSON.parse(response.body);

    if (response.status !== 200) {
      console.error("[IG] Failed to send message:", JSON.stringify(data, null, 2));
      return { success: false, error: data };
    }

    console.log(`[IG] ✅ Reply sent to ${recipientId}`);
    return { success: true, data };
  } catch (error) {
    console.error("[IG] Error sending message:", error.message);
    return { success: false, error: error.message };
  }
}

module.exports = { sendReply };
