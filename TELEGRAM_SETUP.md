# Telegram Bot Setup Guide

This guide explains how to set up a Telegram bot for receiving order notifications.

## Step 1: Create a Bot with BotFather

1. Open Telegram and search for **@BotFather**
2. Start the chat and send the command: `/newbot`
3. Follow the prompts:
   - Choose a display name for your bot (e.g., "E-Commerce Alerts")
   - Choose a username for your bot (must end with "bot", e.g., "ecommerce_alerts_bot")

4. BotFather will provide you with:
   - **Bot Token**: `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`

Keep this token safe! This is your `TELEGRAM_BOT_TOKEN`.

## Step 2: Get Your Chat ID

You need to get your personal Telegram user ID or group ID to receive notifications.

### Option A: Get Personal Chat ID

1. Start a chat with your new bot (find it by username)
2. Send any message to the bot
3. Open this URL in your browser:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   ```
   Replace `<YOUR_BOT_TOKEN>` with your actual bot token

4. Look for your message in the JSON response. You'll see:
   ```json
   {
     "ok": true,
     "result": [
       {
         "update_id": 123456789,
         "message": {
           "message_id": 1,
           "from": {
             "id": 987654321,     // THIS IS YOUR CHAT ID
             "first_name": "John"
           }
         }
       }
     ]
   }
   ```

   Copy the `id` value (e.g., `987654321`). This is your `TELEGRAM_ADMIN_CHAT_ID`.

### Option B: Use a Telegram Bot

1. Search for **@userinfobot** in Telegram
2. Start the chat and send any message
3. It will reply with your user ID

### Option C: Use BotFather

1. Send `/getid` to @BotFather
2. It will reply with your user ID

## Step 3: Create a Group (Optional)

If you want to receive notifications in a group:

1. Create a new Telegram group
2. Add your bot to the group
3. Get the group ID using the same method as above
   - The group ID will have a `-` prefix, like `-123456789`

## Step 4: Configure Environment Variables

Update your `.env.local` file:

```bash
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_ADMIN_CHAT_ID=987654321
```

Or as environment variables in your Spring Boot application:

```bash
export TELEGRAM_BOT_TOKEN="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
export TELEGRAM_ADMIN_CHAT_ID="987654321"
```

## Step 5: Test the Bot

You can test if your bot is working with this curl command:

```bash
curl -X POST "https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage" \
  -d "chat_id={TELEGRAM_ADMIN_CHAT_ID}" \
  -d "text=Hello from E-Commerce API!" \
  -d "parse_mode=HTML"
```

Replace:
- `{TELEGRAM_BOT_TOKEN}` with your actual bot token
- `{TELEGRAM_ADMIN_CHAT_ID}` with your actual chat ID

## Notification Format

When a new order is placed, you'll receive a notification like:

```
New Order Received!
━━━━━━━━━━━━━━━━━
Order ID: 123
Customer: John Doe
Email: john@example.com
Total Amount: $5,999.99
Status: pending

Items:
  • Luxury Watch (Qty: 2) - $2,999.99
  • Designer Handbag (Qty: 1) - $1,899.99
```

## Troubleshooting

### Bot doesn't send messages

1. **Check token format**:
   - Correct: `123456:ABC-DEF...`
   - Check for spaces at the beginning/end

2. **Verify chat ID**:
   - Should be numeric
   - For groups, should have `-` prefix
   - Test with curl command above

3. **Check firewall**:
   - Your server should allow outbound HTTPS to `api.telegram.org`
   - Port 443 must be open

4. **Check logs**:
   ```bash
   # View Spring Boot logs
   tail -f logs/spring.log | grep -i telegram
   ```

### "Not Found" error when getting updates

- Your bot token might be incorrect
- Copy the entire token including the `:` separator
- No spaces before or after

### Group Chat Not Receiving Messages

- Ensure bot is added to the group
- Use negative group ID (e.g., `-123456789`)
- Bot must have permission to send messages in the group

## Best Practices

1. **Use a Group for Production**:
   - Create a dedicated Telegram group for notifications
   - Add multiple admins if needed
   - Archive old messages for record-keeping

2. **Monitor Bot Activity**:
   - Periodically verify the bot is still active
   - Check that messages are being delivered

3. **Secure Your Token**:
   - Never commit `TELEGRAM_BOT_TOKEN` to version control
   - Use environment variables in production
   - Consider rotating tokens if compromised

4. **Handle Message Failures Gracefully**:
   - The application logs telegram failures
   - Order processing continues even if notification fails
   - Email could be an additional fallback

## Advanced Configuration

### Custom Webhook

For high-volume deployments, you can set up a webhook instead of polling:

```bash
curl -X POST "https://api.telegram.org/bot{BOT_TOKEN}/setWebhook" \
  -d "url=https://yourdomain.com/telegram/webhook"
```

### Message Formatting

Telegram supports HTML formatting in notifications:
- `<b>Bold</b>`
- `<i>Italic</i>`
- `<u>Underline</u>`
- `<code>Code</code>`

Our notifications use HTML formatting for better readability.

## Additional Resources

- Telegram Bot API: https://core.telegram.org/bots/api
- BotFather Commands: https://core.telegram.org/bots#botfather
- Telegram Bot Tutorial: https://core.telegram.org/bots/tutorial
