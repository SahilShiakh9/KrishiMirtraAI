const SUPPORTED = ['en','hi','mr','te','ta']
const LANG_NAMES = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  te: 'Telugu',
  ta: 'Tamil'
}

function pickLang(requestLang) {
  if (!requestLang) return 'hi'
  const code = requestLang.toLowerCase().slice(0,2)
  return SUPPORTED.includes(code) ? code : 'en'
}

function safeRange(product) {
  // conservative placeholder ranges for common smallholder options
  const map = {
    'neem oil': '5–10 ml per litre',
    'azadirachtin': '0.2–0.5 ml per litre',
    'chlorothalonil': '2–3 g per litre'
  }
  return map[product.toLowerCase()] || 'follow label (smallest recommended)'
}

function buildHindiReply({problem, steps, chemical, product}){
  const sentences = []
  sentences.push(`Samajh gaya — ${problem}.`)
  sentences.push(`Turant: ${steps.safety}.`)
  sentences.push(`Do kaam: 1) ${steps.one}; 2) ${steps.two}.`)
  if (chemical) {
    const dose = safeRange(product)
    sentences.push(`${product} doza: ${dose}; spray paani se acche se milake chhidkein; pehno dastane aur mask; intezar 24 ghante.`)
  } else {
    sentences.push(`Roj dekhte raho; agar na sudhare to local kisan kendra ko dikhaiye.`)
  }
  sentences.push(`Kya aap ek photo bhej sakte ho? (haan/nahin)`)
  return sentences.slice(0,6).join(' ')
}

function buildMarathiReply({problem, steps, chemical, product}){
  const sentences = []
  sentences.push(`Samajhlo — ${problem}.`)
  sentences.push(`Turant: ${steps.safety}.`)
  sentences.push(`Karna: 1) ${steps.one}; 2) ${steps.two}.`)
  if (chemical) {
    const dose = safeRange(product)
    sentences.push(`${product} matra: ${dose}; paani madhe missaun chhidkaav; glove ani mask vapra; 24 tase thamba.`)
  } else {
    sentences.push(`Dekhata raha; sudharla nahi tar local kisan kendra la dakhva.`)
  }
  sentences.push(`Photo pathavshil ka? (ho/na)`)
  return sentences.slice(0,6).join(' ')
}

function buildProfileContext(profile = {}) {
  if (!profile || typeof profile !== 'object') return ''

  const crops = Array.isArray(profile.primaryCrops) ? profile.primaryCrops.filter(Boolean).join(', ') : ''
  const location = [profile.village, profile.district, profile.state].filter(Boolean).join(', ')
  const details = [
    crops && `main crops: ${crops}`,
    location && `location: ${location}`,
    profile.farmSize && `farm size: ${profile.farmSize} ${profile.farmSizeUnit || 'acre'}`,
    profile.irrigationType && `irrigation: ${profile.irrigationType}`,
    profile.soilType && `soil type: ${profile.soilType}`,
    profile.farmingType && `farming type: ${profile.farmingType}`,
    profile.seasonGoal && `current season goal: ${profile.seasonGoal}`
  ].filter(Boolean)

  return details.length ? details.join('; ') : ''
}

function buildEnglishReply({problem, steps, chemical, product}){
  const sentences = []
  sentences.push(`Understood: ${problem}.`)
  sentences.push(`First: ${steps.safety}.`)
  sentences.push(`Do two things: 1) ${steps.one}; 2) ${steps.two}.`)
  if (chemical) {
    const dose = safeRange(product)
    sentences.push(`${product} dose: ${dose}; mix with clean water, spray in the morning, and wear gloves and a mask.`)
  } else {
    sentences.push(`Keep checking the plant daily; if it spreads fast, show a sample or photo to the local agriculture center.`)
  }
  sentences.push(`Can you send a clear photo of the affected leaf?`)
  return sentences.slice(0,6).join(' ')
}

async function callGroqAPI({ prompt, apiKey, maxTokens = 500 }) {
  if (!apiKey) return null
  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'groq/compound',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7
      })
    })
    if (resp.ok) {
      const json = await resp.json()
      const replyText = json?.choices?.[0]?.message?.content || ''
      return replyText.trim()
    } else {
      const error = await resp.json().catch(() => ({}))
      console.error('Groq API error', resp.status, error)
      return null
    }
  } catch (e) {
    console.error('Groq API call error', e)
    return null
  }
}

const chatbotEngine = {
  async generateReply({ text = '', lang = '', imageDiagnosis = null, lowBandwidth = false, apiKey = '', history = [], farmerProfile = null }) {
    const L = pickLang(lang)
    const languageName = LANG_NAMES[L] || 'English'

    // Very simple intent detection
    const t = (text || '').toLowerCase()
    let problem = ''
    let steps = { safety: 'pani aur bachav pe dhyan dein', one: 'gire hue patte hatao', two: 'pani kam karo' }
    let chemical = false
    let product = ''

    const diseaseKeywords = ['daag','kaala','safed','safed dhabba','fung', 'sukh']
    const pestKeywords = ['keet','keede','worm','sirka']
    const weatherKeywords = ['barish','barish aane','hawa','toofan','taapmaan','aandhi']

    if (imageDiagnosis && imageDiagnosis.label) {
      problem = imageDiagnosis.label
      // if classifier suggests disease, propose neem oil first
      if (imageDiagnosis.type === 'disease') {
        chemical = true
        product = 'Neem oil'
        steps = { safety: 'gila pani kam karein aur gire patte hata dein', one: 'subah 7–9 baje halka sa patte saaf karein', two: '7 din tak zyada paani na dein' }
      }
    } else if (weatherKeywords.some(k=>t.includes(k))) {
      problem = 'mosam khatra: tez barish/hawa'
      steps = { safety: 'bacchon aur pashuon ko door rakho', one: 'khet mein zyada paani na dein', two: 'patton ko support/taan do' }
    } else if (diseaseKeywords.some(k=>t.includes(k))) {
      problem = 'paudhon par daag/sukhna'
      chemical = true
      product = 'Neem oil'
      steps = { safety: 'gila pani kam karein', one: 'gire hue patte hatao', two: 'dhup kam karo aur hawa chalne do' }
    } else if (pestKeywords.some(k=>t.includes(k))) {
      problem = 'keede/keet lagna'
      chemical = true
      product = 'Azadirachtin'
      steps = { safety: 'bacchon ko door rakho', one: 'subah jaldi minimal spray karen', two: 'dekhe agar zyada ho to local kendra se madad lein' }
    } else {
      problem = text || 'aapki samasya'
      steps = { safety: 'khet aur ghar mein suraksha dekhein', one: 'ek tasveer bhejein', two: 'agar jaldi chahiye to local kendra se poochhen' }
    }

    const profileContext = buildProfileContext(farmerProfile)

    // If server-side API key provided, try external AI first
    if (apiKey) {
      try {
        const prompt = []
        prompt.push(`You are a helpful local farming assistant named Kisan Saathi.`)
        prompt.push(`Reply only in ${languageName}. Do not switch language unless the selected language changes.`)
        prompt.push(`Use simple farmer-friendly words. Keep reply under 120 words with 4-6 short sentences.`)
        prompt.push(`Do not use markdown tables. Avoid long introductions.`)
        prompt.push(`Focus on practical steps for crop disease, pests, fertiliser, irrigation, weather risk, and soil health.`)
        if (profileContext) {
          prompt.push(`Use this farmer profile to make advice specific. Do not mention missing fields. Farmer profile: ${profileContext}.`)
        }
        prompt.push(`For yellow spots on banana leaves, consider nutrient deficiency, Sigatoka leaf spot, water stress, or pest damage; ask for details if needed.`)
        prompt.push(`End with one clear actionable tip.`)
        history.slice(-8).forEach((msg) => {
          prompt.push(`${msg.from === 'user' ? 'Farmer' : 'Assistant'}: ${msg.text}`)
        })
        prompt.push(`Farmer: ${text}`)
        if (imageDiagnosis && imageDiagnosis.label) prompt.push(`Image diagnosis: ${imageDiagnosis.label}`)

        const body = {
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt.join('\n') }]
            }
          ],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || 700),
            thinkingConfig: {
              thinkingBudget: Number(process.env.GEMINI_THINKING_BUDGET || 0)
            }
          }
        }

        const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

        const resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(body)
        })

        if (resp.ok) {
          const json = await resp.json()
          const parts = json?.candidates?.[0]?.content?.parts || []
          const replyText = parts.map((part) => part?.text).filter(Boolean).join('\n').trim()
          const finishReason = json?.candidates?.[0]?.finishReason
          const looksCutOff = finishReason === 'MAX_TOKENS' && !/[.!?।]$/.test(replyText)
          if (replyText && !looksCutOff) return replyText

          console.error('Gemini returned incomplete text', { finishReason, length: replyText.length })
        } else {
          const error = await resp.json().catch(() => ({}))
          console.error('Gemini API error', resp.status, error?.error?.message || error)
        }
      } catch (e) {
        console.error('External chat API error, falling back to local rules', e)
        // fall through to local rule-based reply
      }
    }

    // Build reply in chosen language (local fallback)
    if (L === 'mr') {
      return buildMarathiReply({ problem, steps, chemical, product })
    }

    if (L === 'hi') {
      return buildHindiReply({ problem, steps, chemical, product })
    }

    return buildEnglishReply({ problem, steps, chemical, product })
  }
}

export { callGroqAPI }
export default chatbotEngine
