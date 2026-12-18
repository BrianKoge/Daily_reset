export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(error, req, res, next) {
  console.error(error)
  const status = Number.isInteger(error.status) ? error.status : 500
  res.status(status).json({ error: status === 500 ? 'The server encountered an unexpected error.' : error.message })
}
