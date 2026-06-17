// test_webhook.js — Simulates a webhook event to test your bot locally
const http = require("http");

const testPayload = JSON.stringify({
  object: "instagram",
  entry: [
    {
      messaging: [
        {
          sender: { id: "TEST_USER_123" },
          message: {
            mid: "test_msg_001",
            text: "Hello bot!"
          }
        }
      ]
    }
  ]
});

const options = {
  hostname: "localhost",
  port: 3000,
  path: "/webhook",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(testPayload),
  },
};

const req = http.request(options, (res) => {
  let data = "";
  res.on("data", (chunk) => (data += chunk));
  res.on("end", () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Response: ${data}`);
  });
});

req.on("error", (e) => console.error("Error:", e.message));
req.write(testPayload);
req.end();
