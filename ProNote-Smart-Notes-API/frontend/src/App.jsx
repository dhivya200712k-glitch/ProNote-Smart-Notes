
import { useEffect, useState } from 'react'

const API = 'http://localhost:3000/api/notes'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Personal')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function loadNotes() {
    try {
      const response = await fetch(API)
      const result = await response.json()
      if (!response.ok) throw new Error('Could not load notes')
      setNotes(Array.isArray(result) ? result : result.data || [])
      setMessage('')
    } catch (error) {
      setMessage('API connection failed. Please start your backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotes()
  }, [])

  async function saveNote(e) {
    e.preventDefault()
    if (!title.trim()) return

    const note = {
      title,
      description,
      category,
      status: 'pending'
    }

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(note)
        }
      )

      if (!response.ok) throw new Error('Save failed')

      setTitle('')
      setDescription('')
      setCategory('Personal')
      setEditingId(null)
      setMessage('Note saved successfully!')
      await loadNotes()
    } catch (error) {
      setMessage('Could not save note. Check your API server.')
    }
  }

  function editNote(note) {
    setTitle(note.title || '')
    setDescription(note.description || '')
    setCategory(note.category || 'Personal')
    setEditingId(note.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteNote(id) {
    if (!window.confirm('Delete this note?')) return

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Delete failed')
      setMessage('Note deleted!')
      await loadNotes()
    } catch {
      setMessage('Could not delete note.')
    }
  }

  const filteredNotes = notes.filter(note =>
    `${note.title} ${note.description} ${note.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <main className="app">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f6fb; font-family: Arial, sans-serif; }
        .app { max-width: 1100px; margin: auto; padding: 30px 20px; }
        .header { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:15px; }
        .brand { color:#5146d8; font-size:28px; font-weight:800; }
        .subtitle { color:#777; margin-top:7px; }
        .panel { background:white; padding:24px; border-radius:18px; margin-top:25px; box-shadow:0 5px 25px #2020400c; }
        input, textarea, select { width:100%; padding:13px; border:1px solid #ddd; border-radius:9px; margin:8px 0 15px; font-size:15px; }
        textarea { min-height:100px; resize:vertical; }
        label { font-weight:600; font-size:14px; }
        button { border:0; border-radius:9px; padding:12px 17px; cursor:pointer; font-weight:600; }
        .primary { background:#5146d8; color:white; }
        .search { max-width:350px; }
        .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:18px; margin-top:20px; }
        .note { background:white; padding:20px; border-radius:15px; box-shadow:0 4px 18px #2020400c; }
        .note h3 { margin-top:0; overflow-wrap:anywhere; }
        .note p { color:#666; white-space:pre-wrap; overflow-wrap:anywhere; }
        .tag { display:inline-block; background:#eeedff; color:#5146d8; padding:5px 10px; border-radius:20px; font-size:12px; }
        .actions { display:flex; gap:8px; margin-top:15px; }
        .edit { background:#e9efff; color:#3455a4; }
        .delete { background:#ffe9e9; color:#c33; }
        .message { color:#5146d8; margin-top:12px; }
        .empty { color:#777; text-align:center; padding:35px; }
        @media(max-width:600px) { .app {padding:18px 13px;} .panel {padding:18px;} }
      `}</style>

      <header className="header">
        <div>
          <div className="brand">✦ ProNote</div>
          <div className="subtitle">Your ideas, beautifully organized.</div>
        </div>
        <span className="tag">SMART NOTES</span>
      </header>

      <section className="panel">
        <h2>{editingId ? 'Edit Note' : 'Create a New Note'}</h2>
        <form onSubmit={saveNote}>
          <label>Note Title</label>
          <input
            placeholder="Enter your note title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Write your thoughts here..."
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option>Personal</option>
            <option>College</option>
            <option>Work</option>
            <option>Others</option>
          </select>

          <button className="primary" type="submit">
            {editingId ? 'Update Note' : '+ Save Note'}
          </button>
          {editingId && (
            <button type="button" onClick={() => {
              setEditingId(null)
              setTitle('')
              setDescription('')
            }}>Cancel</button>
          )}
        </form>
        {message && <div className="message">{message}</div>}
      </section>

      <section>
        <div className="header" style={{ marginTop: 30 }}>
          <h2>My Notes ({notes.length})</h2>
          <input
            className="search"
            placeholder="🔍 Search notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? <p>Loading notes...</p> : (
          <div className="grid">
            {filteredNotes.map((note, index) => (
              <article className="note" key={note.id ?? index}>
                <span className="tag">{note.category || 'Personal'}</span>
                <h3>{note.title}</h3>
                <p>{note.description}</p>
                <small>{note.status || 'pending'}</small>
                <div className="actions">
                  <button className="edit" onClick={() => editNote(note)}>Edit</button>
                  <button className="delete" onClick={() => deleteNote(note.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && filteredNotes.length === 0 && (
          <div className="panel empty">
            No notes found. Create your first note!
          </div>
        )}
      </section>
    </main>
  )
}

export default App
