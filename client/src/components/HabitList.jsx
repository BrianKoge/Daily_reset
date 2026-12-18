import { useState } from 'react'

export default function HabitList({ habits, busy, onToggle, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState('')
  if (!habits.length) return <p className="empty-state">No habits yet. Add one small thing you want to do each day.</p>
  async function save(id) {
    const name = draft.trim()
    if (!name) return
    await onUpdate(id, name)
    setEditingId(null)
  }
  return (
    <ul className="habit-list">
      {habits.map((habit) => {
        const done = habit.completedToday
        return (
          <li className="habit-item" key={habit.id}>
            <div className="habit-icon" aria-hidden="true">{habit.icon}</div>
            <div className="habit-copy">
              {editingId === habit.id ? <form className="inline-edit" onSubmit={(event) => { event.preventDefault(); save(habit.id) }}><input autoFocus maxLength="60" value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Edit habit name" /><button type="submit" disabled={busy || !draft.trim()}>Save</button><button type="button" onClick={() => setEditingId(null)}>Cancel</button></form> : <><h4>{habit.name}</h4><p>{done ? 'Completed today' : 'A little progress goes a long way'}</p></>}
            </div>
            {editingId !== habit.id && <><span className="streak-pill" title="Current streak">&#128293; {habit.streak}</span><button className={`check-button ${done ? 'is-done' : ''}`} type="button" disabled={busy} onClick={() => onToggle(habit.id)} aria-label={`${done ? 'Undo' : 'Complete'} ${habit.name}`} aria-pressed={done}>{done ? '\u2713' : ''}</button><button className="icon-button" type="button" disabled={busy} onClick={() => { setEditingId(habit.id); setDraft(habit.name) }} aria-label={`Edit ${habit.name}`}>Edit</button><button className="icon-button remove-button" type="button" disabled={busy} onClick={() => onDelete(habit.id)} aria-label={`Delete ${habit.name}`}>&times;</button></>}
          </li>
        )
      })}
    </ul>
  )
}


