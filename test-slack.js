const { WebClient } = require('@slack/web-api');
require('dotenv').config();

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

async function testSlack() {
  try {
    console.log('Testing Slack connection...');
    
    // Test 1: Get bot info
    const auth = await slack.auth.test();
    console.log('✅ Bot info:', auth.user);
    
    // Test 2: List channels
    const channels = await slack.conversations.list({
      types: 'public_channel,private_channel'
    });
    console.log('�� Available channels:');
    channels.channels.forEach(channel => {
      console.log(`- ${channel.name} (${channel.id})`);
    });
    
    // Test 3: Try to send to general channel
    const result = await slack.chat.postMessage({
      channel: 'general',
      text: '🧪 Test message from Recruitee-Slack automation!'
    });
    console.log('✅ Message sent successfully!', result.ts);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Details:', error.data);
  }
}

testSlack();
