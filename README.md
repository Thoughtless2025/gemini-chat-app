# Gemini Chat App

A full-stack web application for chatting with Google's Gemini AI, with persistent chat history.

## Quick Start

1. Get Google OAuth Client ID:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create project → Enable "Generative Language API" 
   - Create OAuth 2.0 Web Application credentials
   - Replace `YOUR_GOOGLE_CLIENT_ID` in `src/App.jsx`

2. Install and run:
   ```
   npm install
   npm run dev
   ```

## The Critical Test

This project tests frontend-to-backend communication that failed in Google Cloud Shell.
Watch for "=== CHAT SAVE REQUEST RECEIVED ===" in server logs!
