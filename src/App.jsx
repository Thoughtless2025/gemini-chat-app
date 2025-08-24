import React, { useState, useEffect } from 'react';

const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID';
const GEMINI_API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

function App() {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    // Initialize Google OAuth
    if (window.google) {
      window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/generative-language.retriever',
        callback: (response) => {
          if (response.access_token) {
            setAccessToken(response.access_token);
            getUserInfo(response.access_token);
          }
        },
      });
    }
  }, []);

  const getUserInfo = async (token) => {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const userInfo = await response.json();
      setUser(userInfo);
      setStatus('Successfully logged in!');
    } catch (error) {
      setStatus('Error getting user info: ' + error.message);
    }
  };

  const handleLogin = () => {
    if (window.google?.accounts?.oauth2) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/generative-language.retriever',
        callback: (response) => {
          if (response.access_token) {
            setAccessToken(response.access_token);
            getUserInfo(response.access_token);
          }
        },
      });
      client.requestAccessToken();
    }
  };

  const sendToGemini = async (message) => {
    try {
      const response = await fetch(GEMINI_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      throw new Error('Failed to get response from Gemini: ' + error.message);
    }
  };

  const saveChatToBackend = async (conversation) => {
    try {
      const response = await fetch('/api/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          conversation: conversation,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error(`Backend save failed: ${response.status}`);
      }

      const result = await response.json();
      setStatus('Chat saved successfully!');
      return result;
    } catch (error) {
      setStatus('Error saving chat: ' + error.message);
      throw error;
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = { role: 'user', content: inputMessage, timestamp: new Date() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);
    setStatus('Sending to Gemini...');

    try {
      // Call Gemini API
      const geminiResponse = await sendToGemini(inputMessage);
      const aiMessage = { role: 'assistant', content: geminiResponse, timestamp: new Date() };
      const finalMessages = [...newMessages, aiMessage];
      setMessages(finalMessages);
      setStatus('Got response from Gemini, saving to backend...');

      // THIS IS THE CRITICAL TEST - Save to backend
      await saveChatToBackend(finalMessages);
      
    } catch (error) {
      setStatus('Error: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!user) {
    return (
      <div className="container">
        <div className="login-container">
          <h1>Gemini Chat App</h1>
          <p>Please login with your Google account to start chatting with Gemini.</p>
          <button onClick={handleLogin}>Login with Google</button>
          {status && <div className={`status ${status.includes('Error') ? 'error' : 'success'}`}>{status}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Chat with Gemini</h1>
        <div>
          <span>Welcome, {user.name}!</span>
          <button onClick={() => { setUser(null); setAccessToken(null); setMessages([]); }} style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </div>

      {status && <div className={`status ${status.includes('Error') ? 'error' : 'success'}`}>{status}</div>}

      <div className="chat-container">
        {messages.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Start a conversation with Gemini!</p>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`}>
              <strong>{msg.role === 'user' ? 'You' : 'Gemini'}:</strong>
              <div>{msg.content}</div>
            </div>
          ))
        )}
      </div>

      <div className="input-container">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message to Gemini..."
          disabled={isLoading}
        />
        <button onClick={handleSendMessage} disabled={isLoading || !inputMessage.trim()}>
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}

export default App;
