import { useState } from 'react'

export default function TaskList({ tasks, busy, onToggle, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState('')
  if (!tasks.length) return <p className="empty-state">Your list is clear. Add a task when you are ready.</p>
  async function save(id) {
    const name = draft.trim()
    if (!name) return
    await onUpdate(id, name)
    setEditingId(null)
  }
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li className={`task-item ${task.completed ? 'is-complete' : ''}`} key={task.id}>
          {editingId === task.id ? <form className="inline-edit task-edit" onSubmit={(event) => { event.preventDefault(); save(task.id) }}><input autoFocus maxLength="120" value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Edit task name" /><button type="submit" disabled={busy || !draft.trim()}>Save</button><button type="button" onClick={() => setEditingId(null)}>Cancel</button></form> : <><label className="task-label"><input type="checkbox" checked={task.completed} disabled={busy} onChange={() => onToggle(task.id)} /><span>{task.name}</span></label><button className="icon-button" type="button" disabled={busy} onClick={() => { setEditingId(task.id); setDraft(task.name) }} aria-label={`Edit ${task.name}`}>Edit</button><button className="icon-button" type="button" disabled={busy} onClick={() => onDelete(task.id)} aria-label={`Delete ${task.name}`}>&times;</button></>}
        </li>
      ))}
    </ul>
  )
}
