const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_FILE = path.join(__dirname, '../../data/notes.json');

async function readNotes() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeNotes(notes) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(notes, null, 2));
}

async function getAll() {
  return readNotes();
}

async function getById(id) {
  const notes = await readNotes();
  return notes.find(note => note.id === id) || null;
}

async function create(data) {
  const notes = await readNotes();
  const now = new Date().toISOString();
  const note = {
    id: randomUUID(),
    title: data.title.trim(),
    description: data.description.trim(),
    category: data.category || 'Others',
    status: data.status || 'pending',
    createdAt: now,
    updatedAt: now
  };
  notes.push(note);
  await writeNotes(notes);
  return note;
}

async function update(id, data) {
  const notes = await readNotes();
  const index = notes.findIndex(note => note.id === id);
  if (index === -1) return null;

  const allowedFields = ['title', 'description', 'category', 'status'];
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      notes[index][field] = typeof data[field] === 'string'
        ? data[field].trim()
        : data[field];
    }
  }
  notes[index].updatedAt = new Date().toISOString();
  await writeNotes(notes);
  return notes[index];
}

async function remove(id) {
  const notes = await readNotes();
  const index = notes.findIndex(note => note.id === id);
  if (index === -1) return false;
  notes.splice(index, 1);
  await writeNotes(notes);
  return true;
}

module.exports = { getAll, getById, create, update, remove };
