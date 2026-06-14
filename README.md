# 🤖 Instagram DM Auto-Reply Bot

Auto-reply to Instagram DMs using AI (Hugging Face free tier).

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Edit .env with your tokens (see below)

# 3. Start the bot
node server.js

# 4. In a NEW terminal, expose your server
ngrok http 3000

# 5. Copy the ngrok https URL → Meta App Dashboard → Webhooks
# 6. Send a DM to your Instagram Business account → Bot replies!
```

## Getting Your Tokens

### Instagram / Meta tokens
1. Go to https://developers.facebook.com/tools/explorer/
2. Select your app
3. Add permissions: `instagram_basic`, `instagram_manage_messages`, `pages_manage_metadata`
4. Generate Access Token → paste as `PAGE_ACCESS_TOKEN` in `.env`
5. Run `GET /me/accounts` to find your Page ID
6. Run `GET /{page-id}?fields=instagram_business_account` to get your IGSID
7. Paste the IGSID as `INSTAGRAM_ACCOUNT_ID` in `.env`

### Hugging Face token
1. Go to https://huggingface.co/settings/tokens
2. Create token with Read access
3. Paste as `HF_API_TOKEN` in `.env`

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Bot not receiving messages | Make sure ngrok is running AND webhook is subscribed in Meta dashboard |
| 503 from Hugging Face | Model is cold-starting, wait ~30s and try again |
| "Token mismatch" error | VERIFY_TOKEN in `.env` must match what you entered in Meta dashboard |
| No reply sent | Check that PAGE_ACCESS_TOKEN has `instagram_manage_messages` permission |
