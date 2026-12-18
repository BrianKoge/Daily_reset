import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { readStore, writeStore } from '../utils/store.js'

const router = Router()
const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value)

router.get('/', async (req, res) => {
  const db = await readStore()
  res.json(db.habits)
})

router.get('/:id', async (req, res) => {
  const db = await readStore()
  const habit = db.habits.find((item) => item.id === req.params.id)
  if (!habit) return res.status(404).json({ error: 'Habit not found.' })
  res.json(habit)
})

router.post('/', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
  const icon = typeof req.body.icon === 'string' ? req.body.icon.trim().slice(0, 8) : '??'
  if (!name || name.length > 60) return res.status(400).json({ error: 'Habit name must be between 1 and 60 characters.' })
  const db = await readStore()
  const habit = { id: randomUUID(), name, icon: icon || '??', dates: [] }
  db.habits.push(habit)
  await writeStore(db)
  res.status(201).json(habit)
})

router.put('/:id', async (req, res) => {
  const db = await readStore()
  const habit = db.habits.find((item) => item.id === req.params.id)
  if (!habit) return res.status(404).json({ error: 'Habit not found.' })
  if (req.body.name !== undefined) {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    if (!name || name.length > 60) return res.status(400).json({ error: 'Habit name must be between 1 and 60 characters.' })
    habit.name = name
  }
  if (req.body.icon !== undefined && typeof req.body.icon === 'string') habit.icon = req.body.icon.trim().slice(0, 8) || '??'
  await writeStore(db)
  res.json(habit)
})

router.delete('/:id', async (req, res) => {
  const db = await readStore()
  const index = db.habits.findIndex((item) => item.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Habit not found.' })
  const [deleted] = db.habits.splice(index, 1)
  await writeStore(db)
  res.json({ deleted: true, habit: deleted })
})

router.post('/:id/complete', async (req, res) => {
  const date = req.body.date ?? new Date().toISOString().slice(0, 10)
  if (typeof date !== 'string' || !validDate(date)) return res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' })
  const db = await readStore()
  const habit = db.habits.find((item) => item.id === req.params.id)
  if (!habit) return res.status(404).json({ error: 'Habit not found.' })
  const exists = habit.dates.includes(date)
  habit.dates = exists ? habit.dates.filter((item) => item !== date) : [...habit.dates, date]
  await writeStore(db)
  res.json({ habit, completed: !exists, date })
})

export default router
