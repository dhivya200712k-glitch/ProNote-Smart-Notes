const express = require('express');
const cors = require('cors');
const notesRouter = require('./routes/notesRoutes');

const app = express();

app.use(express.json());
app.use(cors());
app.use('/api/notes', notesRouter);

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to ProNote – Smart Notes API',
    endpoints: {
      getAllNotes: 'GET /api/notes',
      getNote: 'GET /api/notes/:id',
      createNote: 'POST /api/notes',
      updateNote: 'PUT /api/notes/:id',
      deleteNote: 'DELETE /api/notes/:id'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

module.exports = app;
