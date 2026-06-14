// ============================================
//  instagram.js — Instagram Graph API helper
// ============================================

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GRAPH_API_VERSION = "v22.0";
const BASE_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

/**
 * Send a text reply to an Instagram user via the Graph API.
 * @param {string} recipientId - The Instagram-scoped user ID (IGSID) of the recipient.
 * @param {string} messageText - The text message to send.
 * @returns {Promise<object>} - The API response.
 */
async function sendReply(recipientId, messageText) {
  const url = `${BASE_URL}/me/messages`;

  const body = {
    recipient: {
      id: recipientId,
    },
    message: {
      text: messageText,
    },
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PAGE_ACCESS_TOKEN}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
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
