const Note = require('../models/noteModel');

const categories = ['Personal', 'College', 'Work', 'Others'];
const statuses = ['pending', 'completed'];

function validateNote(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('title is required and must be a non-empty string');
    }
  }
  if (!isUpdate || body.description !== undefined) {
    if (typeof body.description !== 'string' || !body.description.trim()) {
      errors.push('description is required and must be a non-empty string');
    }
  }
  if (body.category !== undefined && !categories.includes(body.category)) {
    errors.push(`category must be one of: ${categories.join(', ')}`);
  }
  if (body.status !== undefined && !statuses.includes(body.status)) {
    errors.push(`status must be one of: ${statuses.join(', ')}`);
  }
  if (isUpdate && !['title', 'description', 'category', 'status'].some(key => body[key] !== undefined)) {
    errors.push('provide at least one field to update');
  }
  return errors;
}

async function getAllNotes(req, res, next) {
  try {
    const notes = await Note.getAll();
    res.json({ success: true, count: notes.length, data: notes });
  } catch (error) { next(error); }
}

async function getNoteById(req, res, next) {
  try {
    const note = await Note.getById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, data: note });
  } catch (error) { next(error); }
}

async function createNote(req, res, next) {
  try {
    const errors = validateNote(req.body);
    if (errors.length) return res.status(400).json({ success: false, errors });
    const note = await Note.create(req.body);
    res.status(201).json({ success: true, message: 'Note created successfully', data: note });
  } catch (error) { next(error); }
}

async function updateNote(req, res, next) {
  try {
    const errors = validateNote(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, errors });
    const note = await Note.update(req.params.id, req.body);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, message: 'Note updated successfully', data: note });
  } catch (error) { next(error); }
}

async function deleteNote(req, res, next) {
  try {
    const deleted = await Note.remove(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) { next(error); }
}

module.exports = { getAllNotes, getNoteById, createNote, updateNote, deleteNote };
