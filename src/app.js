const express = require('express')
const bookRoutes = require('./routes/book.routes')

const app = express()
app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: Date.now() })
})

app.use('/api/books', bookRoutes)

module.exports = app
