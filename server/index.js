import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for now (replace with Firestore)
let chatHistory = [];

// Health check endpoint
app.get('/api/health', (req, res) => {
  console.log('Health check requested');
  res.json({ status: 'Server is running!', timestamp: new Date().toISOString() });
});

// Save chat history endpoint - THE CRITICAL TEST
app.post('/api/history', (req, res) => {
  console.log('=== CHAT SAVE REQUEST RECEIVED ===');
  console.log('Body:', req.body);
  
  try {
    const { userId, conversation, timestamp } = req.body;
    
    if (!userId || !conversation) {
      console.log('Missing required fields');
      return res.status(400).json({ error: 'Missing userId or conversation' });
    }

    const chatRecord = {
      id: Date.now().toString(),
      userId,
      conversation,
      timestamp,
      savedAt: new Date().toISOString()
    };

    chatHistory.push(chatRecord);
    
    console.log('Chat saved successfully!', chatRecord.id);
    res.json({ 
      success: true, 
      chatId: chatRecord.id,
      message: 'Chat saved successfully!' 
    });

  } catch (error) {
    console.error('Error saving chat:', error);
    res.status(500).json({ error: 'Failed to save chat' });
  }
});

// Get chat history for a user
app.get('/api/history/:userId', (req, res) => {
  console.log('Getting history for user:', req.params.userId);
  const userChats = chatHistory.filter(chat => chat.userId === req.params.userId);
  res.json(userChats);
});

// Get all chats (for debugging)
app.get('/api/all-chats', (req, res) => {
  console.log('Getting all chats, count:', chatHistory.length);
  res.json(chatHistory);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Chat history endpoint: http://localhost:${PORT}/api/history`);
  console.log(`💊 Health check: http://localhost:${PORT}/api/health`);
});
