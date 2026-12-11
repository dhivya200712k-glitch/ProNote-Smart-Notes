# ProNote – Smart Notes API

A beginner-friendly REST API built with **Node.js** and **Express.js**. It supports creating, viewing, updating, and deleting notes. Notes are saved in `data/notes.json`, so they remain available after restarting the server.

## 1. Requirements

- Node.js 18 or later
- npm
- Postman, Thunder Client, or another API client

## 2. Install and run

Open a terminal in this project folder and run:

```bash
npm install
npm run dev
```

The API runs at `http://localhost:3000`. For normal start, use `npm start`.

## 3. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/notes` | Get all notes |
| GET | `/api/notes/:id` | Get one note |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

## 4. Create a note

Send a `POST` request to `http://localhost:3000/api/notes` with `Content-Type: application/json`:

```json
{
  "title": "DBMS Revision",
  "description": "Revise normalization and SQL joins.",
  "category": "College",
  "status": "pending"
}
```

`title` and `description` are required. `category` can be `Personal`, `College`, `Work`, or `Others`. `status` can be `pending` or `completed`. Category and status default to `Others` and `pending`.

The response includes a generated unique ID and timestamps. Copy the returned `id` to use in GET, PUT, and DELETE requests.

## 5. Update a note

Send a `PUT` request to `/api/notes/NOTE_ID`. Include only the fields you want to change, for example:

```json
{
  "status": "completed"
}
```

## 6. Example test order

1. `GET /` — check that the server is running.
2. `POST /api/notes` — create a note.
3. `GET /api/notes` — confirm it appears.
4. `GET /api/notes/NOTE_ID` — retrieve it by its returned ID.
5. `PUT /api/notes/NOTE_ID` — update it.
6. `DELETE /api/notes/NOTE_ID` — delete it.
7. `GET /api/notes/NOTE_ID` — confirm it returns `404 Note not found`.

## Project structure

```text
ProNote-Smart-Notes-API/
├── data/
│   └── notes.json
├── src/
│   ├── controllers/
│   │   └── notesController.js
│   ├── models/
│   │   └── noteModel.js
│   ├── routes/
│   │   └── notesRoutes.js
│   └── app.js
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Notes

- This project uses a local JSON file for simple persistence, suitable for a learning/demo project.
- Do not commit `node_modules` to GitHub.
- This is a backend API. GitHub Pages cannot run the Node.js server; use a Node.js hosting service to deploy the live API.
