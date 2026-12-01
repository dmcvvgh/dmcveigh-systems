# Lab 5, Part C: Trace of Posting a Message

## DevTools notes (what I saw in the Network tab)

| Item | What I recorded |
|---|---|
| Request method | POST |
| Request URL | http://localhost:3000/messages |
| Status code | 201 Created |
| Request body (what the browser sent) | `{content: "hello yall"}` |
| Response body (what the server sent back) | `{"id":6,"content":"hello yall","created_at":"2026-12-01 06:26:08"}` |

## Code trace

The steps below follow one post through the code. They use the file names and line numbers in `labs/lab-05/message-wall/` as committed.

1. **Front end, the click.** In `public/index.html` the form `messageForm` is on lines 19 to 22. `public/app.js` line 57 registers `postMessage` to run when the form is submitted.
2. **Front end, `postMessage()`** (`public/app.js`, lines 33 to 44). It stops the page reload (line 34), reads and trims the text (line 36), and checks it isn't empty (line 37). Then `fetch('/messages', ...)` on lines 40 to 44 sends a `POST` with the header `Content-Type: application/json` and the body `{"content":"hello yall"}`.
3. **Server, the route** (`server.js`, line 39: `app.post('/messages', ...)`). Express reads the JSON body (`express.json()`), the handler trims `req.body.content` (line 40), and checks it is not empty (line 43) and not over 280 characters (line 44).
4. **Database, the SQL** (`db.js`, `saveMessage()`, lines 24 to 26). The server runs `INSERT INTO messages (content) VALUES (?)` with the text, then `SELECT id, content, created_at FROM messages WHERE id = ?` to read the saved row back, including the id and timestamp the database filled in.
5. **Server, the response** (`server.js`, line 49). `res.status(201).json(...)` sends back the saved row as JSON, with status 201 Created.
6. **Front end, showing it.** Back in `postMessage()`, the response is OK so it clears the input (line 50) and calls `loadMessages()`, which sends `GET /messages` (`public/app.js`, line 12). The server answers from `getAllMessages()` (`db.js`, line 31), and `renderMessages()` redraws the list with the new note.

## Do the two agree?

Yes. DevTools showed method POST to `/messages` with `{content: "hello yall"}`, and the code trace shows `postMessage()` building that exact request (lines 40 to 44). DevTools showed status 201 with the saved row as the response, and the server returns that on line 49. The `id` and `created_at` in the response were added by the database, not by the browser, which matches the SQL in `db.js`.
