import { useEffect, useState } from 'react'
import './App.css'

const API = 'https://pronote-smart-notes.onrender.com/api/notes'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Personal')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadNotes() {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load notes')
      const result = await response.json()
      setNotes(result.data || [])
      setError('')
    } catch {
      setError('API connection failed. Please check your backend.')
    }
  }

  useEffect(() => {
    loadNotes()
  }, [])

  async function saveNote(e) {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      setError('Please enter title and description.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category })
      })

      const result = await response.json()
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Unable to save note')
      }

      setTitle('')
      setDescription('')
      setCategory('Personal')
      await loadNotes()
    } catch (err) {
      setError(err.message || 'Unable to save note.')
    } finally {
      setLoading(false)
    }
  }

  async function deleteNote(id) {
    if (!window.confirm('Delete this note?')) return

    try {
      const response = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Delete failed')
      await loadNotes()
    } catch {
      setError('Unable to delete note.')
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1>✦ ProNote</h1>
        <p>Your ideas, beautifully organized.</p>
        <span>SMART NOTES</span>
      </header>

      <section className="form-card">
        <h2>Create a New Note</h2>
        <form onSubmit={saveNote}>
          <label>Note Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Enter note title"
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Write your thoughts..."
            rows="5"
          />

          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option>Personal</option>
            <option>College</option>
            <option>Work</option>
            <option>Others</option>
          </select>

          <button disabled={loading}>
            {loading ? 'Saving...' : '+ Save Note'}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="notes-section">
        <h2>My Notes ({notes.length})</h2>
        {notes.length === 0 ? (
          <p className="empty">No notes yet. Create your first note!</p>
        ) : (
          <div className="notes-grid">
            {notes.map(note => (
              <article className="note-card" key={note.id}>
                <span className="category">{note.category}</span>
                <h3>{note.title}</h3>
                <p>{note.description}</p>
                <button className="delete" onClick={() => deleteNote(note.id)}>
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default App