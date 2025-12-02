const express = require('express')
const app = express()
app.use(express.json())

const bookRoutes = require('./routes/book.routes')
const helloRoutes = require('./routes/hello.routes')

app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: Date.now() })
})

app.use('/api/books', bookRoutes)
app.use('/hello', helloRoutes)

module.exports = app
