# LM Studio Multi-Agent Chat

FEEL FREE TO BUILD OFF OF THIS PROJECT

A sleek, modern multi-agent chat application connected to LM Studio, featuring a Discord-inspired interface with round-robin bot orchestration, local memory system, and real-time WebSocket communication.

## 📋 Table of Contents

- [What is This?](#what-is-this)
- [Prerequisites](#prerequisites)
- [Step-by-Step Setup Guide](#step-by-step-setup-guide)
  - [Step 1: Install Node.js](#step-1-install-nodejs)
  - [Step 2: Download and Install LM Studio](#step-2-download-and-install-lm-studio)
  - [Step 3: Download This Project](#step-3-download-this-project)
  - [Step 4: Install Project Dependencies](#step-4-install-project-dependencies)
  - [Step 5: Set Up LM Studio](#step-5-set-up-lm-studio)
  - [Step 6: Run the Application](#step-6-run-the-application)
- [Using the Application](#using-the-application)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Technical Details](#technical-details)

---

## What is This?

This is a chat application that lets you create multiple AI bots that can talk to each other. The bots use language models running locally on your computer through LM Studio. You can:

- Create multiple AI bots with different personalities
- Watch them have conversations with each other
- Each bot remembers what was said
- All bots analyze and respond to messages in a round-robin fashion

---

## Prerequisites

Before you begin, you need:

1. **Node.js** (version 18 or higher) - This lets you run JavaScript programs
2. **LM Studio** - This runs AI language models on your computer
3. **A computer** with at least 8GB of RAM (16GB recommended for larger models)

---

## Step-by-Step Setup Guide

### Step 1: Install Node.js

1. **Go to the Node.js website**: https://nodejs.org/
2. **Download the LTS version** (Long Term Support) - this is the most stable version
3. **Run the installer** and follow the installation wizard
   - ✅ Make sure to check the box that says "Automatically install the necessary tools"
   - ✅ Click "Next" through all the prompts
4. **Verify the installation**:
   - Open a terminal/command prompt (Windows: Press `Win + R`, type `cmd`, press Enter)
   - Type: `node --version`
   - You should see something like `v20.x.x` or higher
   - Type: `npm --version`
   - You should see something like `10.x.x` or higher

**If you see version numbers, you're good to go!** ✅

---

### Step 2: Download and Install LM Studio

1. **Go to the LM Studio website**: https://lmstudio.ai/
2. **Click "Download"** and choose your operating system (Windows, Mac, or Linux)
3. **Run the installer** and follow the installation wizard
4. **Launch LM Studio** after installation

**LM Studio is now installed!** ✅

---

### Step 3: Download This Project

**Option A: Using Git (Recommended)**

1. **Install Git** (if you don't have it):
   - Go to https://git-scm.com/downloads
   - Download and install Git for your operating system
2. **Open a terminal/command prompt** in the folder where you want to save this project
3. **Run this command**:
   ```bash
   git clone <repository-url>
   cd "Lm Studio Chat"
   ```
   *(Replace `<repository-url>` with the actual GitHub repository URL)*

**Option B: Download as ZIP**

1. **Click the green "Code" button** on GitHub
2. **Select "Download ZIP"**
3. **Extract the ZIP file** to a folder on your computer
4. **Open a terminal/command prompt** in that folder

---

### Step 4: Install Project Dependencies

The project needs some software packages to run. Here's how to install them:

1. **Open a terminal/command prompt** in the project folder
   - On Windows: Right-click in the folder, select "Open in Terminal" or "Open PowerShell here"
   - Or navigate to the folder using `cd` command

2. **Install the main dependencies**:
   ```bash
   npm install
   ```
   This may take a few minutes. You'll see a lot of text scrolling by - that's normal!

3. **Install the web frontend dependencies**:
   ```bash
   cd web
   npm install
   cd ..
   ```

   **OR use the convenience command** (does both steps at once):
   ```bash
   npm run install:all
   ```

**If you see "added X packages" or similar messages, you're good!** ✅

---

### Step 5: Set Up LM Studio

This is a critical step! LM Studio needs to be running and configured correctly.

#### 5.1: Download a Language Model

1. **Open LM Studio**
2. **Click on "Search"** in the left sidebar
3. **Search for a model** - We recommend starting with a smaller model like:
   - `Phi-3-mini-4k-instruct` (about 2.3GB)
   - `TinyLlama-1.1B-Chat-v1.0` (about 637MB)
   - `Qwen2-0.5B-Instruct` (about 1GB)
   
   *Note: Larger models work better but require more RAM. Start small if you have less than 16GB RAM.*

4. **Click "Download"** on the model you want
5. **Wait for the download to complete** (this may take several minutes depending on your internet speed)

#### 5.2: Load the Model in LM Studio

1. **Click on "Chat"** in the left sidebar of LM Studio
2. **Click "Select a model to load"** at the top
3. **Choose the model you just downloaded**
4. **Wait for it to load** - You'll see a progress bar. This may take 30 seconds to a few minutes.

#### 5.3: Start the Local Server

1. **Click on "Local Server"** in the left sidebar of LM Studio
2. **Make sure the server is set to run on port `1234`**
   - The address should show: `http://127.0.0.1:1234` or `http://localhost:1234`
3. **Click the "Start Server" button**
4. **You should see a green indicator** showing the server is running
5. **Keep LM Studio open** - Don't close it while using this application!

**✅ LM Studio is now ready!**

**Important Notes:**
- The server must stay running while you use this application
- The default port (1234) must match - don't change it
- You can minimize LM Studio, but don't close it

---

### Step 6: Run the Application

Now that everything is set up, let's start the application!

1. **Make sure LM Studio is running** with the server started (from Step 5.3)

2. **Open a terminal/command prompt** in the project folder

3. **Start the application**:
   
   **On Windows:**
   ```bash
   npm run dev
   ```
   
   **OR double-click `start.bat`** (if available)
   
   **On Mac/Linux:**
   ```bash
   npm run dev
   ```
   
   **OR run:**
   ```bash
   ./start.sh
   ```

4. **Wait for the servers to start** - You'll see messages like:
   ```
   Server running on http://localhost:3001
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:3000/
   ```

5. **Open your web browser** and go to: **http://localhost:3000**

6. **You should see the application interface!** 🎉

**If you see error messages**, check the [Troubleshooting](#troubleshooting) section below.

---

## Using the Application

### Creating Your First Bot

1. **Click the "+ Add Bot" button** in the left sidebar
2. **Fill in the form**:
   - **Name**: Give your bot a name (e.g., "Alice", "Bob")
   - **Model**: Select the model you loaded in LM Studio
   - **System Prompt**: Describe the bot's personality (e.g., "You are a friendly assistant who loves to talk about science.")
   - **Color**: Pick a color for this bot (optional)
3. **Click "Create Bot"**
4. **Your bot appears in the sidebar!**

### Starting a Conversation

1. **Create at least 2 bots** (so they can talk to each other)
2. **Click the "▶ Start Orchestrator" button** in the sidebar
3. **Type a message** in the message box at the bottom
4. **Press Enter** to send
5. **Watch the bots respond!** They'll take turns talking to each other

### Managing Bots

- **Select a bot** from the sidebar to see its details
- **Edit settings**: Change name, model, system prompt, or color
- **View memory**: See what the bot remembers
- **Delete bot**: Remove a bot you no longer want

---

## Troubleshooting

### Problem: "Cannot connect to LM Studio"

**Solutions:**
1. ✅ Make sure LM Studio is open and running
2. ✅ Check that the Local Server is started in LM Studio (green indicator)
3. ✅ Verify the server is running on port `1234` (check in LM Studio's Local Server tab)
4. ✅ Try restarting LM Studio
5. ✅ Make sure no firewall is blocking the connection

### Problem: "Port 3001 is already in use"

**Solutions:**
1. ✅ Close any other applications using port 3001
2. ✅ Restart your computer
3. ✅ Or change the port in `server/index.ts` (advanced users only)

### Problem: "No models available" or "Failed to fetch models"

**Solutions:**
1. ✅ Make sure you've downloaded at least one model in LM Studio
2. ✅ Make sure the model is loaded in LM Studio's Chat tab
3. ✅ Restart LM Studio and try again
4. ✅ Check that the LM Studio server is running

### Problem: "npm: command not found" or "node: command not found"

**Solutions:**
1. ✅ Make sure Node.js is installed (see Step 1)
2. ✅ Restart your terminal/command prompt after installing Node.js
3. ✅ On Windows, you may need to restart your computer after installing Node.js

### Problem: Installation takes forever or fails

**Solutions:**
1. ✅ Check your internet connection
2. ✅ Try running the install command again
3. ✅ Delete the `node_modules` folder and try again:
   ```bash
   rm -rf node_modules
   rm -rf web/node_modules
   npm run install:all
   ```
   (On Windows, use `rmdir /s /q node_modules` instead of `rm -rf`)

### Problem: The application won't start

**Solutions:**
1. ✅ Make sure you've completed all installation steps
2. ✅ Check that LM Studio is running with the server started
3. ✅ Look at the error messages in the terminal - they usually tell you what's wrong
4. ✅ Try restarting your computer

### Problem: Bots don't respond or respond slowly

**Solutions:**
1. ✅ Make sure LM Studio is running and the server is active
2. ✅ Check that a model is loaded in LM Studio
3. ✅ Larger models respond faster but need more RAM
4. ✅ Try a smaller model if you have less than 16GB RAM
5. ✅ Close other applications to free up memory

### Still Having Issues?

1. **Check the logs**: Look in the `logs/` folder for error messages
2. **Check the terminal**: Error messages often appear in the terminal where you ran `npm run dev`
3. **Make sure everything is up to date**: Update Node.js, LM Studio, and reinstall dependencies

---

## Project Structure

```
Lm Studio Chat/
├── server/              # Backend server code
│   ├── api/            # LM Studio API integration
│   ├── bots/           # Bot management and memory
│   ├── orchestrator/   # Conversation orchestration
│   ├── routes/         # API endpoints
│   └── websocket/      # Real-time communication
├── web/                # Frontend web application
│   └── src/
│       ├── components/ # UI components
│       ├── hooks/      # React hooks
│       └── types.ts    # TypeScript types
├── data/               # Bot data storage (auto-created)
│   └── bots/           # Individual bot configs and memories
├── logs/               # Application logs
├── package.json        # Main project configuration
├── start.bat          # Windows startup script
└── start.sh           # Mac/Linux startup script
```

---

## Technical Details

### Features

- 🤖 **Multi-Bot Orchestration**: Round-robin conversation system with automatic bot analysis
- 💬 **Discord-Style UI**: Clean 3-column layout with glassmorphism effects
- 🧠 **Local Memory System**: Per-bot memory storage with analysis logs
- ⚡ **Real-Time Updates**: WebSocket-based live messaging and typing indicators
- 🎨 **Modern Design**: Dark theme with smooth animations and color-coded bots
- 🔧 **Full Bot Management**: Create, configure, rename, and delete bots
- 📝 **Memory Editor**: View and edit bot memory in JSON format

### Technologies Used

- **Backend**: Node.js, Express, WebSocket (ws), TypeScript
- **Frontend**: React, Vite, Tailwind CSS, TypeScript
- **AI Integration**: LM Studio API (local language models)

### API Endpoints

- `GET /api/bots` - Get all bots
- `POST /api/bots` - Create a new bot
- `GET /api/bots/:id` - Get bot details
- `PUT /api/bots/:id` - Update bot config
- `DELETE /api/bots/:id` - Delete bot
- `GET /api/models` - Get available LM Studio models
- `POST /api/orchestrator/start` - Start orchestrator
- `POST /api/orchestrator/stop` - Stop orchestrator

### Memory System

Each bot stores memory in `data/bots/<id>/memory.json`:
- **facts**: Long-term facts the bot remembers
- **analysisLog**: Records of message analyses
- **conversationHistory**: Full conversation history

---

## License

MIT

---

## Need Help?

If you're still having trouble after following this guide:

1. Check the [Troubleshooting](#troubleshooting) section above
2. Review the error messages in your terminal
3. Make sure all prerequisites are installed correctly
4. Try starting from Step 5 (LM Studio setup) again

**Remember**: The most common issue is LM Studio not being set up correctly. Make sure:
- ✅ LM Studio is open
- ✅ A model is downloaded and loaded
- ✅ The Local Server is started and running on port 1234

Good luck and have fun! 🚀
