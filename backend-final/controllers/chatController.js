import chatbotEngine, { callGroqAPI } from '../utils/chatbotEngine.js'

export async function handleMessage(req, res) {
  try {
    const { text = '', lang = '', imageDiagnosis = null, lowBandwidth = false, apiKey: requestApiKey = '', history = [], farmerProfile = null, provider = '' } = req.body || {}

    // Choose API key based on provider
    let apiKey = ''
    if (provider === 'groq') {
      apiKey = process.env.GROQ_API_KEY || ''
    } else {
      apiKey = process.env.CHAT_API_KEY || process.env.GEMINI_API_KEY || requestApiKey || ''
    }

    // For Groq provider, build a simple prompt and call Groq directly
    if (provider === 'groq' && apiKey) {
      const languageName = lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : lang === 'te' ? 'Telugu' : lang === 'ta' ? 'Tamil' : 'English'
      const prompt = []
      prompt.push(`You are a helpful local farming assistant named Kisan Saathi.`)
      prompt.push(`Reply ONLY in ${languageName}. Use simple farmer-friendly words. Keep reply under 100 words with 4-5 short sentences.`)
      prompt.push(`Do not use markdown tables. Avoid long introductions.`)
      if (imageDiagnosis && imageDiagnosis.label) {
        prompt.push(`Image diagnosis: ${imageDiagnosis.label}. Cause: ${imageDiagnosis.cause || 'unknown'}. Provide practical steps and treatment recommendations.`)
      }
      prompt.push(`Farmer question: ${text}`)

      try {
        const groqReply = await callGroqAPI({ prompt: prompt.join('\n'), apiKey, maxTokens: 500 })
        if (groqReply) {
          return res.json({ success: true, reply: groqReply, source: 'groq' })
        }
      } catch (e) {
        console.error('Groq call error, falling back to local', e)
      }
    }

    // Default: use chatbotEngine (Gemini or local fallback)
    const reply = await chatbotEngine.generateReply({ text, lang, imageDiagnosis, lowBandwidth, apiKey, history, farmerProfile })

    return res.json({ success: true, reply, source: apiKey ? 'gemini' : 'local' })
  } catch (err) {
    console.error('Chat controller error', err)
    return res.status(500).json({ success: false, error: err.message || 'Server error' })
  }
}

export async function handleWeatherRisk(req, res) {
  try {
    const { weather = {}, lang = 'en', skipAI = false } = req.body || {}

    if (skipAI) {
      return res.json({ success: true, advice: '', source: 'none', skipped: true })
    }

    const weatherApiKey = process.env.GROQ_API_KEY || ''

    if (!weatherApiKey) {
      return res.status(400).json({ success: false, error: 'Weather AI service not configured' })
    }

    const current = weather.current || {}
    const forecast = Array.isArray(weather.forecast) ? weather.forecast.slice(0, 3) : []
    const forecastText = forecast
      .map((day) => `Day ${new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}: temp ${day.max}°/${day.min}°, rain ${day.rain}%`)
      .join('; ')

    const languageName = lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : lang === 'te' ? 'Telugu' : lang === 'ta' ? 'Tamil' : 'English'
    
    const prompt = `You are an expert farming advisor. Reply ONLY in ${languageName} using simple, local farmer-friendly words. Do NOT include English words or transliterations. Using the live farm weather data below, provide:
- Pest & Disease Risk
- Risk level: Low / Medium / High with reason
- One action recommendation.
Keep the answer short, practical, and easy for a farmer to follow. Do not use markdown tables.
Weather: temperature ${current.temperature ?? 'unknown'}°C, humidity ${current.humidity ?? 'unknown'}%, rain chance ${current.rainChance ?? 'unknown'}%, wind ${current.wind ?? 'unknown'} km/h, UV ${current.uv ?? 'unknown'}%, pressure ${current.pressure ?? 'unknown'} mb, visibility ${current.visibility ?? 'unknown'} km.
Forecast: ${forecastText}`

    try {
      const advice = await callGroqAPI({ prompt, apiKey: weatherApiKey, maxTokens: 400 })
      if (advice) {
        return res.json({ success: true, advice: advice.trim(), source: 'weather_api' })
      }
    } catch (e) {
      console.error('Weather AI call error', e)
    }

    // Fallback to local reply generator
    try {
      const fallbackReply = await chatbotEngine.generateReply({ text: 'barish hawa', lang, apiKey: '' })
      return res.json({ success: true, advice: fallbackReply.trim(), source: 'local_fallback', weatherApiWarning: 'Using local fallback' })
    } catch (e) {
      console.error('Fallback error', e)
      return res.status(500).json({ success: false, error: 'Unable to generate weather advice' })
    }
  } catch (err) {
    console.error('Weather risk AI error', err)
    return res.status(500).json({ success: false, error: 'Server error' })
  }
}
