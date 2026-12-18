import express from 'express'
import habits from './routes/habits.js'
import tasks from './routes/tasks.js'
import { notFound, errorHandler } from './middleware/errors.js'
import { readStore } from './utils/store.js'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '20kb' }))
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
app.get('/api/health', async (req, res) => {
  await readStore()
  res.json({ status: 'ok' })
})
app.get('/api/dashboard', async (req, res) => {
  const today = req.query.date ?? new Date().toISOString().slice(0, 10)
  if (!isDate(today)) return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' })
  const db = await readStore()
  const habits = db.habits.map((habit) => ({ ...habit, completedToday: habit.dates.includes(today), streak: calculateStreak(habit.dates, today) }))
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    const key = date.toISOString().slice(0, 10)
    const done = db.habits.filter((habit) => habit.dates.includes(key)).length
    return { date: key, label: date.toLocaleDateString('en', { weekday: 'short' }), percentage: db.habits.length ? Math.round(done / db.habits.length * 100) : 0, isToday: key === today }
  })
  res.json({ habits, tasks: db.tasks.filter((task) => task.date === today), weekly })
})
app.use('/api/habits', habits)
app.use('/api/tasks', tasks)
app.use(notFound)
app.use(errorHandler)

function calculateStreak(dates, today) {
  const completed = new Set(dates)
  const cursor = new Date(`${today}T12:00:00`)
  if (!completed.has(today)) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (completed.has(cursor.toISOString().slice(0, 10))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
export default app
