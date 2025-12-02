const express = require('express')
const router = express.Router()

router.get('/', (req, res) => {
  res.json({
    message: 'Hello DevSecOps 🚀',
    time: Date.now()
  })
})

module.exports = router
