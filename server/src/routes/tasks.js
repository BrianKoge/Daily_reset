import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { readStore, writeStore } from '../utils/store.js'

const router = Router()
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
router.get('/', async (req, res) => {
  const db = await readStore()
  const date = req.query.date
  if (date && !isDate(date)) return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' })
  res.json(date ? db.tasks.filter((task) => task.date === date) : db.tasks)
})
router.get('/:id', async (req, res) => {
  const db = await readStore()
  const task = db.tasks.find((item) => item.id === req.params.id)
  if (!task) return res.status(404).json({ error: 'Task not found.' })
  res.json(task)
})
router.post('/', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
  const date = req.body.date ?? new Date().toISOString().slice(0, 10)
  if (!name || name.length > 120) return res.status(400).json({ error: 'Task name must be between 1 and 120 characters.' })
  if (!isDate(date)) return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' })
  const db = await readStore()
  const task = { id: randomUUID(), name, completed: false, date }
  db.tasks.push(task)
  await writeStore(db)
  res.status(201).json(task)
})
router.put('/:id', async (req, res) => {
  const db = await readStore()
  const task = db.tasks.find((item) => item.id === req.params.id)
  if (!task) return res.status(404).json({ error: 'Task not found.' })
  if (req.body.name !== undefined) {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    if (!name || name.length > 120) return res.status(400).json({ error: 'Task name must be between 1 and 120 characters.' })
    task.name = name
  }
  if (req.body.completed !== undefined && typeof req.body.completed !== 'boolean') return res.status(400).json({ error: 'Completed must be true or false.' })
  if (typeof req.body.completed === 'boolean') task.completed = req.body.completed
  if (req.body.toggle === true) task.completed = !task.completed
  await writeStore(db)
  res.json(task)
})
router.delete('/:id', async (req, res) => {
  const db = await readStore()
  const index = db.tasks.findIndex((item) => item.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Task not found.' })
  const [deleted] = db.tasks.splice(index, 1)
  await writeStore(db)
  res.json({ deleted: true, task: deleted })
})
export default router
