import { useCallback, useEffect, useState } from 'react'
import HabitList from './components/HabitList.jsx'
import StatCard from './components/StatCard.jsx'
import TaskList from './components/TaskList.jsx'
import WeeklyChart from './components/WeeklyChart.jsx'
import { api } from './services/api.js'
import './App.css'

const habitIcons = ['\u{1F4D6}', '\u{1F3C3}', '\u{1F4A7}', '\u{270D}\u{FE0F}', '\u{1F9D8}', '\u{1F331}']
const todayLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date())

function App() {
  const [dashboard, setDashboard] = useState({ habits: [], tasks: [], weekly: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [habitName, setHabitName] = useState('')
  const [taskName, setTaskName] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    setError('')
    try { setDashboard(await api.getDashboard()) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    let active = true
    api.getDashboard().then((data) => { if (active) setDashboard(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const completed = dashboard.habits.filter((habit) => habit.completedToday).length
  const progress = dashboard.habits.length ? Math.round((completed / dashboard.habits.length) * 100) : 0
  const streakTotal = dashboard.habits.reduce((sum, habit) => sum + habit.streak, 0)

  async function perform(action) {
    setBusy(true)
    setError('')
    try { await action(); await refresh() }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  async function addHabit(event) {
    event.preventDefault()
    const name = habitName.trim()
    if (!name) return
    await perform(async () => { await api.createHabit(name, habitIcons[dashboard.habits.length % habitIcons.length]); setHabitName('') })
  }

  async function addTask(event) {
    event.preventDefault()
    const name = taskName.trim()
    if (!name) return
    await perform(async () => { await api.createTask(name); setTaskName('') })
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div><a className="brand" href="#top">Daily Reset<span>.</span></a><p>Your day, your goals, your progress.</p></div>
        <time>{todayLabel}</time>
      </header>
      <section className="welcome-card" id="top">
        <div><p className="eyebrow">YOUR PERSONAL SPACE</p><h2>Make today count.</h2><p>Small steps every day lead to big changes.</p></div>
        <div className="welcome-mark" aria-hidden="true">&#10022;</div>
      </section>
      <section className="stats-grid" aria-label="Today's statistics">
        <StatCard label="Habits completed" value={`${completed}/${dashboard.habits.length}`} detail="Keep showing up" />
        <StatCard label="Current streaks" value={`${streakTotal} days`} detail="Across all habits" />
        <StatCard label="Daily progress" value={`${progress}%`} detail="You are building momentum" />
      </section>
      {error && <div className="error-banner" role="alert"><span>{error}</span><button type="button" onClick={refresh}>Retry</button></div>}
      {loading ? <div className="loading-card" role="status">Loading your daily reset...</div> : (
        <div className="dashboard-grid">
          <section className="panel">
            <div className="section-heading"><div><h3>Daily habits</h3><p>Build consistency, one habit at a time.</p></div></div>
            <form className="add-form" onSubmit={addHabit}><label className="visually-hidden" htmlFor="habit-name">New habit</label><input id="habit-name" maxLength="60" value={habitName} onChange={(event) => setHabitName(event.target.value)} placeholder="Add a habit..." required /><button disabled={busy || !habitName.trim()}>Add habit</button></form>
            <HabitList habits={dashboard.habits} busy={busy} onToggle={(id) => perform(() => api.toggleHabit(id))} onUpdate={(id, name) => perform(() => api.updateHabit(id, name))} onDelete={(id) => perform(() => api.deleteHabit(id))} />
          </section>
          <section className="panel">
            <div className="section-heading"><div><h3>Today's checklist</h3><p>Make space for what matters.</p></div><span className="task-count">{dashboard.tasks.filter((task) => task.completed).length}/{dashboard.tasks.length}</span></div>
            <form className="task-form" onSubmit={addTask}><label className="visually-hidden" htmlFor="task-name">New task</label><input id="task-name" maxLength="120" value={taskName} onChange={(event) => setTaskName(event.target.value)} placeholder="Add a task..." required /><button aria-label="Add task" disabled={busy || !taskName.trim()}>+</button></form>
            <TaskList tasks={dashboard.tasks} busy={busy} onToggle={(id) => perform(() => api.toggleTask(id))} onUpdate={(id, name) => perform(() => api.updateTask(id, name))} onDelete={(id) => perform(() => api.deleteTask(id))} />
          </section>
          <section className="panel progress-panel"><div className="section-heading"><div><h3>Your weekly rhythm</h3><p>Habit completion over the last seven days.</p></div></div><WeeklyChart days={dashboard.weekly} /></section>
        </div>
      )}
      <footer>DAILY RESET - ONE DAY AT A TIME</footer>
    </main>
  )
}

export default App
