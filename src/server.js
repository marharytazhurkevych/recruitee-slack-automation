const express = require('express');
const { WebClient } = require('@slack/web-api');
require('dotenv').config();

const app = express();
const PORT = 3000;
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

// Basic middleware
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running!' });
});

// Simple test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Hello from your Recruitee-Slack automation!' });
});

// Recruitee webhook endpoint
app.post('/webhook/recruitee', async (req, res) => {
  console.log('📨 Received webhook from Recruitee:', JSON.stringify(req.body, null, 2));

  try {
    if (req.body.test === true) {
      console.log('🧪 Test webhook received from Recruitee');

      await slack.chat.postMessage({
        channel: process.env.SLACK_DEFAULT_CHANNEL,
        text: `🧪 Recruitee webhook test successful! Your automation is working.`
      });

      console.log('✅ Test Slack message sent!');
      return res.json({ success: true, message: 'Test webhook processed!' });
    }

    res.json({ success: true, message: 'Webhook processed!' });
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test webhook endpoint
app.post('/webhook/test', async (req, res) => {
  console.log('🧪 Test webhook triggered');
  try {
    // Send test Slack message
    await slack.chat.postMessage({
      channel: process.env.SLACK_DEFAULT_CHANNEL,
      text: `🧪 Test message from Recruitee-Slack automation!`
    });
    console.log('✅ Test Slack message sent!');
    res.json({ success: true, message: 'Test webhook processed and Slack message sent!' });
  } catch (error) {
    console.error('❌ Error sending test message:', error);
    res.status(500).json({ error: 'Failed to send Slack message' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/test`);
  console.log(` Recruitee webhook: http://localhost:${PORT}/webhook/recruitee`);
  console.log(` Test webhook: http://localhost:${PORT}/webhook/test`);
});
