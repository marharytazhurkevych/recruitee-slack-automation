const express = require('express');
const { WebClient } = require('@slack/web-api');
require('dotenv').config();

const app = express();
const PORT = 3000;
const slack = new WebCli  -d '{
    "nv.SLACK_BOT_TOKEN);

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
  console.log('📨 Received webhook from Recruitee:', req.body);
  
  try {
    const { event, data } = req.body;
    
    // Process different events
    if (event === 'candidate_assigned' || event === 'move_on_pipeline') {
      console.log('📝 Processing candidate event:', event);
      
      const { candidate, job } = data;
      
      // Create message based on event type
      let message = '';
      if (event === 'candidate_assigned') {
        message = `🎯 New candidate ${candidate.first_name} ${candidate.last_name} assigned to ${job.title} position.`;
      } else if (event === 'move_on_pipeline') {
        message = `📈 Candidate ${candidate.first_name} ${candidate.last_name} moved in ${job.title} pipeline.`;
      }
      
      // Send Slack message
      await slack.chat.postMessage({
        channel: process.env.SLACK_DEFAULT_CHANNEL,
        text: message,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: message
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Candidate:*\n${candidate.first_name} ${candidate.last_name}`
              },
              {
                type: 'mrkdwn',
                text: `*Job:*\n${job.title}`
              },
              {
                type: 'mrkdwn',
                text: `*Event:*\n${event}`
              }
            ]
          }
        ]
      });
      
      console.log('✅ Slack message sent successfully!');
    }
    
    res.json({ success: true, message: 'Webhook processed!' });
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test webhook endpoint
app.post('/webhook/test', async (req, res) => {
  const testData = {
    event: 'candidate_assigned',
    data: {
      candidate: {
        id: 12345,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@example.com'
      },
      job: {
        id: 67890,
        title: 'Senior Frontend Engineer',
        url: 'https://yourcompany.recruitee.com/o/senior-frontend-engineer'
      }
    }
  };
  
  console.log('🧪 Test webhook triggered:', testData);
  
  try {
    await slack.chat.postMessage({
      channel: process.env.SLACK_DEFAULT_CHANNEL,
      text: `🧪 Test message: Candidate ${testData.data.candidate.first_name} ${testData.data.candidate.last_name} assigned to ${testData.data.job.title}!`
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
  console.log(`✅ Health check: http://localhost:3000/health`);
  console.log(`🧪 Test endpoint: http://localhost:3000/test`);
  console.log(`�� Recruitee webhook: http://localhost:3000/webhook/recruitee`);
  console.log(`�� Test webhook: http://localhost:3000/webhook/test`);
});
