# Digital Message Wall

A small full-stack app with three layers:

| Layer | File | Runs in |
|---|---|---|
| Front end (page and JavaScript) | `public/index.html`, `public/app.js` | the browser |
| Back end (API routes) | `server.js` | Node.js on your computer |
| Database (SQLite) | `db.js`, creates `messages.db` | a file on your disk |

## Run it

```bash
cd labs/lab-05/message-wall
npm install
npm start
```

Open http://localhost:3000. Stop the server with Ctrl+C.

## API

- `GET /messages` returns all messages as JSON (200).
- `POST /messages` with `{"content": "..."}` saves one and returns it (201). Empty or over 280 characters returns 400.
