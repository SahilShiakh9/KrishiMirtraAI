import React, { useState, useEffect } from 'react'
import { Upload, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const MLPrediction = () => {
  const navigate = useNavigate()
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [apiStatus, setApiStatus] = useState('checking')
  const [language, setLanguage] = useState('en')
  const [suggestion, setSuggestion] = useState(null)
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [suggestionError, setSuggestionError] = useState(null)
  const [getAiSuggestion, setGetAiSuggestion] = useState(false)
  const [suggestionSource, setSuggestionSource] = useState('')
  const ML_SERVICE_URL = 'http://localhost:5001'

  useEffect(() => {
    checkMLServiceHealth()
  }, [])

  const checkMLServiceHealth = async () => {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/health`)
      setApiStatus(res.ok ? 'connected' : 'disconnected')
    } catch {
      setApiStatus('disconnected')
    }
  }

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
    setError(null)
    setSuggestion(null)
    setSuggestionError(null)
  }

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value)
  }

  const fetchAiSuggestion = async (prediction) => {
    if (!prediction) return
    setSuggestionLoading(true)
    setSuggestionError(null)
    setSuggestion(null)
    setSuggestionSource('')

    try {
      const response = await fetch('http://localhost:8000/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: `Detected ${prediction.disease} on ${prediction.plant}. Cause: ${prediction.cause}. Cure: ${prediction.cure}. Please recommend practical pesticides, treatments, and protective measures for a small farmer. Keep the answer short, clear, and in the selected language.`,
          lang: language,
          imageDiagnosis: { label: prediction.disease, type: 'disease' },
          history: [],
          provider: 'groq'
        })
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        setSuggestionError(data?.error || 'AI suggestion failed')
      } else {
        setSuggestion(data.reply)
        setSuggestionSource(data.source === 'groq' ? 'Groq' : 'Fallback')
      }
    } catch (err) {
      console.error('AI suggestion error', err)
      setSuggestionError('Unable to get AI suggestion')
    } finally {
      setSuggestionLoading(false)
    }
  }

  const handlePredict = async () => {
    if (!image) return setError('Please select an image first')
    if (apiStatus !== 'connected') return setError('Backend not running!')

    const formData = new FormData()
    formData.append('image', image)

    setLoading(true)
    setError(null)
    setSuggestion(null)
    setSuggestionError(null)
    setSuggestionSource('')
    setResult(null)

    try {
      const response = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      if (!response.ok || !data.success) {
        setError(data?.error || 'Prediction failed')
      } else {
        setResult(data)
        if (getAiSuggestion) {
          fetchAiSuggestion(data)
        }
      }
    } catch (err) {
      console.error(err)
      setError('Cannot connect to ML backend')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setImage(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-green-50 via-white to-green-50">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-full border border-green-300 bg-white px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 transition"
          >
            Back to Home
          </button>
          <div className="text-sm text-green-700 font-semibold">AI Detection</div>
        </div>

        <div className="bg-white border border-green-200 rounded-3xl shadow-xl overflow-hidden">
          <div className="px-6 md:px-10 py-8 md:py-10 border-b border-green-100 bg-gradient-to-r from-green-50 to-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-green-100 text-green-800 border border-green-300 px-3 py-1 text-xs font-bold">
              Smart Farming
            </div>
            <h1 className="mt-4 text-3xl md:text-4xl font-black text-green-800">
              AI Plant Disease Detection
            </h1>
            <p className="mt-2 text-gray-700 text-sm md:text-base">
              Upload a leaf image to detect plant disease instantly
            </p>
          </div>

          <div className="px-6 md:px-10 py-8 md:py-10">
            <div
              className={[
                'flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold border',
                apiStatus === 'checking' && 'bg-yellow-50 text-yellow-800 border-yellow-200',
                apiStatus === 'connected' && 'bg-green-50 text-green-800 border-green-200',
                apiStatus === 'disconnected' && 'bg-red-50 text-red-800 border-red-200',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {apiStatus === 'checking' && (
                <>
                  <Loader2 className="animate-spin" size={16} /> Checking backend...
                </>
              )}
              {apiStatus === 'connected' && (
                <>
                  <CheckCircle size={16} /> Backend connected
                </>
              )}
              {apiStatus === 'disconnected' && (
                <>
                  <AlertCircle size={16} /> Backend offline
                </>
              )}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(220px,_1fr)_auto] items-end">
              <div>
                <label htmlFor="language" className="block text-sm font-semibold text-gray-700 mb-2">
                  Answer language
                </label>
                <select
                  id="language"
                  value={language}
                  onChange={handleLanguageChange}
                  className="w-full rounded-2xl border border-green-200 bg-white px-4 py-3 text-base text-green-900 shadow-sm focus:border-green-500 focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="mr">Marathi</option>
                  <option value="te">Telugu</option>
                  <option value="ta">Tamil</option>
                </select>
              </div>
              <div className="text-sm text-gray-600">
                AI advice will appear in the selected language after prediction.
              </div>
            </div>

            <div className="mt-6">
              {preview ? (
                <div className="relative rounded-2xl overflow-hidden border border-green-200 bg-green-50">
                  <img src={preview} alt="preview" className="w-full max-h-[460px] object-cover" />
                  <button
                    onClick={() => document.getElementById('fileInput').click()}
                    className="absolute inset-0 m-auto h-11 w-40 rounded-full bg-green-700/90 text-white font-semibold text-sm hover:bg-green-800 transition"
                  >
                    Change Image
                  </button>
                </div>
              ) : (
                <label className="block cursor-pointer">
                  <input
                    id="fileInput"
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    hidden
                  />
                  <div className="border-2 border-dashed border-green-300 rounded-2xl p-10 text-center bg-green-50 hover:bg-green-100 transition">
                    <Upload size={44} className="text-green-600 mx-auto mb-4" />
                    <p className="text-green-900 font-semibold">Click to upload or drag & drop</p>
                    <p className="text-xs text-green-700 mt-1">PNG, JPG, GIF (max 10MB)</p>
                  </div>
                </label>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 font-semibold">
                {error}
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={getAiSuggestion}
                  onChange={(e) => setGetAiSuggestion(e.target.checked)}
                  className="w-4 h-4 accent-green-600 cursor-pointer"
                />
                <span className="text-sm font-semibold text-gray-700">Get AI farming suggestion (uses Groq)</span>
              </label>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handlePredict}
                disabled={!image || loading}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-5 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} /> Analyzing...
                  </>
                ) : (
                  'Predict'
                )}
              </button>
              {image && (
                <button
                  onClick={handleClear}
                  className="flex-1 inline-flex items-center justify-center rounded-full border-2 border-green-600 text-green-700 font-bold py-3 px-5 hover:bg-green-50 transition"
                >
                  Clear
                </button>
              )}
            </div>

            {result && (
              <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6">
                <h2 className="text-lg font-bold text-green-900 mb-4">Prediction Result</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between rounded-xl bg-white border border-green-100 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-600">Plant</span>
                    <span className="text-sm font-bold text-green-700">{result.plant}</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white border border-green-100 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-600">Disease</span>
                    <span className="text-sm font-bold text-green-700">{result.disease}</span>
                  </div>

                  <div className="md:col-span-2 rounded-xl bg-white border border-green-100 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-600">Confidence</span>
                      <span className="text-sm font-bold text-green-700">
                        {(result.confidence * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-green-100 overflow-hidden">
                      <div
                        className="h-full bg-green-600 transition-all"
                        style={{ width: `${result.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 rounded-xl bg-white border border-green-100 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-600">Cause</span>
                    <p className="text-sm font-semibold text-green-700 mt-1">{result.cause}</p>
                  </div>

                  <div className="md:col-span-2 rounded-xl bg-white border border-green-100 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-600">Cure</span>
                    <p className="text-sm font-semibold text-green-700 mt-1">{result.cure}</p>
                  </div>
                </div>
              </div>
            )}
            {suggestionLoading && result && (
              <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <h2 className="text-lg font-bold text-blue-900 mb-3">AI suggestion</h2>
                <p className="text-sm text-blue-700">Loading AI advice in the selected language from Groq...</p>
              </div>
            )}
            {suggestionError && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
                {suggestionError}
              </div>
            )}
            {suggestion && (
              <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-blue-900">AI suggestion</h2>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                    {suggestionSource}
                  </span>
                </div>
                <p className="text-sm text-blue-700 whitespace-pre-line">{suggestion}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MLPrediction
