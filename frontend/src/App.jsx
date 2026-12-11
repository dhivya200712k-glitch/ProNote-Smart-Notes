
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = 'https://pronote-smart-notes.onrender.com/api/notes'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Personal')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [dark, setDark] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadNotes() {
    try {
      const response = await fetch(API)
      const result = await response.json()
      if (!response.ok) throw new Error('Could not load notes')
      setNotes(result.data || [])
      setError('')
    } catch {
      setError('API connection failed. Please try again.')
    }
  }

  useEffect(() => {
    loadNotes()
  }, [])

  function resetForm() {
    setTitle('')
    setDescription('')
    setCategory('Personal')
    setEditingId(null)
  }

  function editNote(note) {
    setEditingId(note.id)
    setTitle(note.title || '')
    setDescription(note.description || '')
    setCategory(note.category || 'Personal')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveNote(e) {
    e.preventDefault()

    if (!title.trim() || !description.trim()) {
      setError('Please enter title and description.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, description, category })
        }
      )

      const result = await response.json()
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Unable to save note')
      }

      resetForm()
      await loadNotes()
    } catch (err) {
      setError(err.message || 'Unable to save note.')
    } finally {
      setLoading(false)
    }
  }

  async function deleteNote(id) {
    if (!window.confirm('Are you sure you want to delete this note?')) return

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Delete failed')
      await loadNotes()
    } catch {
      setError('Unable to delete note.')
    }
  }

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch =
        (note.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (note.description || '').toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        filter === 'All' || note.category === filter

      return matchesSearch && matchesCategory
    })
  }, [notes, search, filter])

  return (
    <main className={`app ${dark ? 'dark' : ''}`}>
      <div className="container">
        <header className="header">
          <h1>✦ ProNote</h1>
          <p>Your ideas, beautifully organized.</p>
          <span>SMART NOTES</span>
          <button type="button" onClick={() => setDark(!dark)}>
            {dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </header>

        <section className="form-card">
          <h2>{editingId ? '✏️ Edit Note' : 'Create a New Note'}</h2>

          <form onSubmit={saveNote}>
            <label>Note Title</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter note title"
              required
            />

            <label>Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Write your thoughts..."
              rows="5"
              required
            />

            <label>Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option>Personal</option>
              <option>College</option>
              <option>Work</option>
              <option>Other</option>
            </select>

            <button type="submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : editingId
                  ? 'Update Note'
                  : '+ Save Note'}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </form>

          {error && <p className="error">{error}</p>}
        </section>

        <section className="notes-section">
          <h2>My Notes ({notes.length})</h2>

          <input
            type="search"
            placeholder="🔍 Search notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="filters">
            {['All', 'Personal', 'College', 'Work', 'Other'].map(item => (
              <button
                type="button"
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? 'active' : ''}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredNotes.length === 0 ? (
            <p className="empty">No notes found.</p>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map(note => (
                <article className="note-card" key={note.id}>
                  <span className="category">{note.category}</span>
                  <h3>{note.title}</h3>
                  <p>{note.description}</p>

                  <div className="actions">
                    <button type="button" onClick={() => editNote(note)}>
                      ✏️ Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      className="delete"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
