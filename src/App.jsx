import { useEffect, useState } from 'react'
import { signInWithGoogle, signOut, getCurrentUser, onAuthStateChange } from './lib/auth'
import { getNotes, createNote, updateNote, deleteNote } from './lib/notes'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [notes, setNotes] = useState([])
  const [notesLoading, setNotesLoading] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingContent, setEditingContent] = useState('')

  useEffect(() => {
    getCurrentUser()
      .then((u) => setUser(u))
      .finally(() => setAuthLoading(false))

    const unsubscribe = onAuthStateChange((u) => setUser(u))
    return unsubscribe
  }, [])

  useEffect(() => {
    if (user) {
      loadNotes()
    } else {
      setNotes([])
    }
  }, [user])

  async function loadNotes() {
    setNotesLoading(true)
    try {
      const data = await getNotes()
      setNotes(data)
    } catch (err) {
      alert('메모를 불러오지 못했습니다: ' + err.message)
    } finally {
      setNotesLoading(false)
    }
  }

  async function handleLogin() {
    try {
      await signInWithGoogle()
    } catch (err) {
      alert('로그인에 실패했습니다: ' + err.message)
    }
  }

  async function handleLogout() {
    try {
      await signOut()
    } catch (err) {
      alert('로그아웃에 실패했습니다: ' + err.message)
    }
  }

  async function handleCreate() {
    const content = newContent.trim()
    if (!content) return
    try {
      await createNote(content)
      setNewContent('')
      await loadNotes()
    } catch (err) {
      alert('메모 저장에 실패했습니다: ' + err.message)
    }
  }

  function startEdit(note) {
    setEditingId(note.id)
    setEditingContent(note.content)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditingContent('')
  }

  async function handleUpdate(id) {
    const content = editingContent.trim()
    if (!content) return
    try {
      await updateNote(id, content)
      cancelEdit()
      await loadNotes()
    } catch (err) {
      alert('메모 수정에 실패했습니다: ' + err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteNote(id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
    } catch (err) {
      alert('메모 삭제에 실패했습니다: ' + err.message)
    }
  }

  if (authLoading) {
    return (
      <section id="center">
        <p>불러오는 중...</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section id="center">
        <h1>메모장</h1>
        <button type="button" className="counter" onClick={handleLogin}>
          구글로 로그인
        </button>
      </section>
    )
  }

  return (
    <section id="center" className="memo-app">
      <div className="memo-header">
        <h1>메모장</h1>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          로그아웃
        </button>
      </div>

      <div className="memo-input">
        <input
          type="text"
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="새 메모를 입력하세요"
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <button type="button" className="counter" onClick={handleCreate}>
          저장
        </button>
      </div>

      {notesLoading ? (
        <p>불러오는 중...</p>
      ) : (
        <ul className="memo-list">
          {notes.map((note) => (
            <li key={note.id} className="memo-item">
              {editingId === note.id ? (
                <>
                  <input
                    type="text"
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdate(note.id)}
                  />
                  <button type="button" onClick={() => handleUpdate(note.id)}>
                    저장
                  </button>
                  <button type="button" onClick={cancelEdit}>
                    취소
                  </button>
                </>
              ) : (
                <>
                  <span className="memo-content">{note.content}</span>
                  <button type="button" onClick={() => startEdit(note)}>
                    수정
                  </button>
                  <button type="button" onClick={() => handleDelete(note.id)}>
                    삭제
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default App
