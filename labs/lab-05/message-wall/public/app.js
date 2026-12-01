// LAYER 1: THE FRONT END (runs in the browser)
// This code can be read and changed by anyone using the page, so the server
// re-checks everything it receives.

const form = document.getElementById('messageForm');
const input = document.getElementById('messageInput');
const list = document.getElementById('messageList');
const errorBox = document.getElementById('error');

// Ask the server for all messages (GET /messages) and draw them on the page.
async function loadMessages() {
  const response = await fetch('/messages');
  const messages = await response.json();
  renderMessages(messages);
}

// Turn the array of messages into sticky-note elements.
// textContent (not innerHTML) keeps a message like "<script>" from running as code.
function renderMessages(messages) {
  list.innerHTML = '';
  for (const msg of messages) {
    const note = document.createElement('div');
    note.className = 'note';
    note.textContent = msg.content;
    const time = document.createElement('small');
    time.textContent = new Date(msg.created_at.replace(' ', 'T') + 'Z').toLocaleString();
    note.appendChild(time);
    list.appendChild(note);
  }
}

// When the form is submitted, send the text to the server (POST /messages).
async function postMessage(event) {
  event.preventDefault();            // stop the browser from reloading the page
  errorBox.textContent = '';
  const content = input.value.trim();
  if (!content) { errorBox.textContent = 'Please type a message first.'; return; }

  try {
    const response = await fetch('/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    if (!response.ok) {
      const data = await response.json();
      errorBox.textContent = data.error || 'Something went wrong.';
      return;
    }
    input.value = '';
    await loadMessages();            // fetch the list again so the new message shows
  } catch (err) {
    errorBox.textContent = 'Could not reach the server. Is it running?';
  }
}

form.addEventListener('submit', postMessage);
loadMessages();                      // runs once when the page opens
