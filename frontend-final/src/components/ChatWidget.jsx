import React, { useEffect, useRef, useState } from 'react'
import { getData } from '@/context/userContext'

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

const languageOptions = [
  { value: 'en', label: 'English', speech: 'en-IN' },
  { value: 'hi', label: 'Hindi', speech: 'hi-IN' },
  { value: 'mr', label: 'Marathi', speech: 'mr-IN' },
  { value: 'te', label: 'Telugu', speech: 'te-IN' },
  { value: 'ta', label: 'Tamil', speech: 'ta-IN' },
]

const localFallbackReply = (message, lang) => {
  const lower = message.toLowerCase()
  const isHindi = lang === 'hi'
  const isMarathi = lang === 'mr'

  if (isHindi) {
    if (lower.includes('hi') || lower.includes('hello')) return 'Namaste! Main Kisan Saathi hoon. Aap apni fasal, rog, paani, ya khaad ke baare mein pooch sakte hain. Tip: fasal ka naam aur lakshan saath mein likhiye.'
    return 'Abhi Gemini se jawab nahi aa raha, par main madad kar sakta hoon. Fasal ka naam, samasya, aur kitne din se dikkat hai yeh batayein. Tip: patte ya phal ki photo bhejna sabse useful hota hai.'
  }

  if (isMarathi) {
    if (lower.includes('hi') || lower.includes('hello')) return 'Namaskar! Mi Kisan Saathi aahe. Tumhi pik, rog, paani, khat kiwa havaaman babat vicharu shakta. Tip: pikache naav ani lakshane ekatra sanga.'
    return 'Sadhya Gemini kadun uttar yet nahi, pan mi madat karu shakto. Pikache naav, samasya, ani kiti divasapasun aahe te sanga. Tip: panancha photo pathavla tar changle margadarshan milte.'
  }

  if (lower.includes('hi') || lower.includes('hello')) return 'Hello! I am Kisan Saathi. Ask me about crops, disease, irrigation, pests, fertiliser, or weather risk. Tip: include the crop name and symptoms.'
  return 'Gemini is not responding right now, but I can still help. Tell me the crop name, symptoms, and how many days the issue has been present. Tip: a clear leaf or fruit photo helps diagnosis.'
}

const askBackend = async ({ cleanText, lang, messages, farmerProfile }) => {
  const response = await fetch(`${BACKEND}/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: cleanText,
      lang,
      history: messages.slice(-8),
      farmerProfile,
    }),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data?.success) {
    throw new Error(data?.error || `Backend chat failed (${response.status})`)
  }
  return data.reply
}

export default function ChatWidget({ onClose }) {
  const { user } = getData()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [lang, setLang] = useState('en')
  const [isListening, setIsListening] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const boxRef = useRef()

  useEffect(() => {
    boxRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Use Chrome for voice input')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = languageOptions.find((item) => item.value === lang)?.speech || 'en-IN'
    recognition.interimResults = false
    recognition.start()
    setIsListening(true)
    recognition.onresult = (event) => {
      setText(event.results[0][0].transcript)
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
  }

  const send = async () => {
    const cleanText = text.trim()
    if (!cleanText || isSending) return

    const userMsg = { from: 'user', text: cleanText }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setText('')
    setIsSending(true)

    try {
      const reply = await askBackend({ cleanText, lang, messages, farmerProfile: user?.farmerProfile })
      setMessages((items) => [...items, { from: 'bot', text: reply }])
    } catch (err) {
      console.error('Chat error:', err)
      setMessages((items) => [
        ...items,
        {
          from: 'bot',
          text: localFallbackReply(cleanText, lang),
          meta: err.message,
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div style={{ position: 'fixed', right: 20, bottom: 90, width: 360, maxWidth: 'calc(100vw - 32px)', zIndex: 1100, boxShadow: '0 8px 30px rgba(0,0,0,0.2)' }}>
      <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 440 }}>
        <div style={{ background: '#16a34a', color: '#fff', padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 800 }}>Kisan Saathi</div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>Farmer friend</div>
          <button onClick={onClose} style={{ background: 'transparent', border: 0, color: '#fff', cursor: 'pointer', fontSize: 22, lineHeight: 1 }}>x</button>
        </div>

        <div style={{ padding: 12, flex: 1, overflowY: 'auto', background: '#f8faf5' }}>
          {messages.map((message, index) => (
            <div key={index} style={{ marginBottom: 10, textAlign: message.from === 'user' ? 'right' : 'left' }}>
              <div style={{ display: 'inline-block', background: message.from === 'user' ? '#dcfce7' : '#fff', padding: 10, borderRadius: 8, maxWidth: '88%', whiteSpace: 'pre-wrap' }}>
                {message.text}
              </div>
              {message.meta && (
                <div style={{ marginTop: 3, fontSize: 11, color: '#9a3412' }}>
                  API note: {message.meta}
                </div>
              )}
            </div>
          ))}
          {isSending && (
            <div style={{ display: 'inline-block', background: '#fff', padding: 10, borderRadius: 8, fontSize: 14 }}>
              Thinking...
            </div>
          )}
          <div ref={boxRef} />
        </div>

        <div style={{ padding: 10, background: '#fff', borderTop: '1px solid #eee' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <select value={lang} onChange={(event) => setLang(event.target.value)} style={{ padding: 7, borderRadius: 6, border: '1px solid #ddd' }}>
              {languageOptions.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={startMic} style={{ background: isListening ? '#f97316' : '#16a34a', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 6, minWidth: 76 }}>
              {isListening ? 'Stop' : 'Mic'}
            </button>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type message..."
              style={{ flex: 1, minWidth: 0, padding: 9, border: '1px solid #ddd', borderRadius: 6 }}
              onKeyDown={(event) => event.key === 'Enter' && send()}
            />
            <button disabled={isSending} onClick={send} style={{ background: isSending ? '#86efac' : '#16a34a', color: '#fff', border: 0, padding: '8px 12px', borderRadius: 6 }}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
