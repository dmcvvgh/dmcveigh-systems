// LAYER 2: THE BACKEND (SERVER)
// This program runs on your computer, not in the browser. It waits for HTTP
// requests, talks to the database, and sends back responses.

const express = require('express');
const path = require('path');
const { saveMessage, getAllMessages } = require('./db');

const app = express();
const PORT = 3000;
const MAX_LENGTH = 280;

// Lets the server read JSON sent in a request body (req.body).
app.use(express.json());

// Log every request so you can watch them arrive in the terminal.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);
  next();
});

// Serve the front end files (public/index.html and app.js) to the browser.
// Because the page and the API come from the same address, no CORS setup is needed.
app.use(express.static(path.join(__dirname, 'public')));

// GET /messages: the browser asks for all messages.
// Request: no body. Response: 200 and a JSON array.
app.get('/messages', (req, res) => {
  try {
    res.json(getAllMessages());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not read messages' });
  }
});

// POST /messages: the browser sends a new message to save.
// Request body: { "content": "hello" }. Response: 201 and the saved message.
app.post('/messages', (req, res) => {
  const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';

  // Never trust the browser: check the input here, even if the page checked too.
  if (!content) return res.status(400).json({ error: 'Message cannot be empty' });
  if (content.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Message must be ${MAX_LENGTH} characters or fewer` });
  }

  try {
    res.status(201).json(saveMessage(content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not save message' });
  }
});

app.listen(PORT, () => console.log(`Message wall running at http://localhost:${PORT}`));
