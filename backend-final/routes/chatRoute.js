import express from 'express'
import { handleMessage, handleWeatherRisk } from '../controllers/chatController.js'

const router = express.Router()

// POST /chat/message
router.post('/message', handleMessage)
router.post('/weather-risk', handleWeatherRisk)

// GET /chat/message - simple info for browser visits
router.get('/message', (req, res) => {
	res.send('<h3>Chat endpoint</h3><p>Use POST /chat/message with JSON {text, lang}</p>')
})

export default router
