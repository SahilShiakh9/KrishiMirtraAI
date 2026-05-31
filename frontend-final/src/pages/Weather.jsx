import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import {
  ChevronRight,
  Droplet,
  Eye,
  Gauge,
  LocateFixed,
  MapPin,
  Moon,
  Navigation,
  RefreshCw,
  Wind,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { WeatherIcon } from '@/components/weather/WeatherIcon'

const DEFAULT_LOCATION = { name: 'Khed, MH', lat: 18.338, lon: 73.846 }
const REFRESH_MS = 5 * 60 * 1000

const weatherCodeToText = (code = 0) => {
  if (code === 0) return 'Clear'
  if (code === 1) return 'Mainly clear'
  if (code === 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code <= 48) return 'Foggy'
  if (code <= 59) return 'Drizzle'
  if (code <= 69) return 'Rainy'
  if (code <= 79) return 'Snow/Sleet'
  if (code <= 84) return 'Showers'
  if (code <= 95) return 'Thunderstorm'
  return 'Severe thunderstorm'
}

const formatTime = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '--:--'
    : date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

const getHourlyIndex = (hourly, currentTime) => {
  if (!hourly?.time?.length) return 0
  const idx = hourly.time.findIndex((value) => value === currentTime)
  if (idx >= 0) return idx

  const now = new Date(currentTime).getTime()
  if (Number.isNaN(now)) return 0
  return hourly.time.reduce((closest, time, index) => {
    const currentDiff = Math.abs(new Date(time).getTime() - now)
    const closestDiff = Math.abs(new Date(hourly.time[closest]).getTime() - now)
    return currentDiff < closestDiff ? index : closest
  }, 0)
}

const getHourlyValue = (hourly, currentTime, key, fallback = 0) => {
  const values = hourly?.[key]
  if (!values?.length) return fallback
  const index = getHourlyIndex(hourly, currentTime)
  return values[index] ?? values[0] ?? fallback
}

const aqiLabel = (value) => {
  if (value <= 50) return 'Good'
  if (value <= 100) return 'Moderate'
  if (value <= 150) return 'Sensitive'
  if (value <= 200) return 'Unhealthy'
  if (value <= 300) return 'Very unhealthy'
  return 'Hazardous'
}

const uvLabel = (value) => {
  if (value >= 8) return 'Very High'
  if (value >= 6) return 'High'
  if (value >= 3) return 'Moderate'
  return 'Low'
}

const visibilityLabel = (km) => {
  if (km >= 8) return 'Excellent'
  if (km >= 4) return 'Good'
  if (km >= 1) return 'Moderate'
  return 'Poor'
}

const pressureTrend = (hourly, currentTime, pressure) => {
  const values = hourly?.pressure_msl
  if (!values?.length) return 'Steady'
  const index = getHourlyIndex(hourly, currentTime)
  const previous = values[Math.max(0, index - 3)] ?? pressure
  if (pressure > previous + 1) return 'Rising'
  if (pressure < previous - 1) return 'Falling'
  return 'Steady'
}

const beaufortForce = (speed) => {
  if (speed < 1) return '0 (Calm)'
  if (speed < 6) return '1 (Light Air)'
  if (speed < 12) return '2 (Light Breeze)'
  if (speed < 20) return '3 (Gentle Breeze)'
  if (speed < 29) return '4 (Moderate Breeze)'
  if (speed < 39) return '5 (Fresh Breeze)'
  return '6+ (Strong Wind)'
}

const parseWeather = (data) => {
  const current = data.current
  const currentTime = current?.time
  const pressure = Math.round(current?.pressure_msl ?? getHourlyValue(data.hourly, currentTime, 'pressure_msl'))

  return {
    current: {
      time: currentTime,
      temperature: Math.round(current?.temperature_2m ?? 0),
      apparent: Math.round(current?.apparent_temperature ?? current?.temperature_2m ?? 0),
      humidity: Math.round(current?.relative_humidity_2m ?? 0),
      dewPoint: Math.round(current?.dew_point_2m ?? getHourlyValue(data.hourly, currentTime, 'dew_point_2m')),
      pressure,
      pressureTrend: pressureTrend(data.hourly, currentTime, pressure),
      wind: Math.round(current?.wind_speed_10m ?? 0),
      windDirection: current?.wind_direction_10m ?? 0,
      windGust: Math.round(current?.wind_gusts_10m ?? 0),
      rainChance: Math.round(getHourlyValue(data.hourly, currentTime, 'precipitation_probability')),
      rainVolume: current?.precipitation ?? getHourlyValue(data.hourly, currentTime, 'precipitation'),
      uv: Math.round(getHourlyValue(data.hourly, currentTime, 'uv_index')),
      visibility: Math.round((getHourlyValue(data.hourly, currentTime, 'visibility') / 1000) * 10) / 10,
      conditionCode: current?.weather_code ?? 0,
      condition: weatherCodeToText(current?.weather_code ?? 0),
      sunrise: data.daily?.sunrise?.[0],
      sunset: data.daily?.sunset?.[0],
      moonrise: data.daily?.sunrise?.[0],
      moonset: data.daily?.sunset?.[0],
    },
    forecast: (data.daily?.time || []).map((date, idx) => ({
      date,
      max: Math.round(data.daily.temperature_2m_max[idx]),
      min: Math.round(data.daily.temperature_2m_min[idx]),
      rain: data.daily.precipitation_sum[idx] ?? 0,
      code: data.daily.weather_code?.[idx] ?? 0,
    })),
    hourly: data.hourly,
    raw: data,
  }
}

const fetchPlaceName = async ({ lat, lon }) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
    )
    if (!response.ok) return 'Your Farm'
    const data = await response.json()
    const address = data.address || {}
    const city = address.city || address.town || address.village || address.county || 'Your Farm'
    const state = address.state ? `, ${address.state}` : ''
    return `${city}${state}`
  } catch {
    return 'Your Farm'
  }
}

const fetchAirQuality = async (coords) => {
  const params = new URLSearchParams({
    latitude: coords.lat,
    longitude: coords.lon,
    current: 'us_aqi',
    timezone: 'auto',
  })
  const response = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`)
  if (!response.ok) throw new Error(`Unable to fetch AQI (${response.status})`)
  const data = await response.json()
  return Math.round(data.current?.us_aqi ?? 0)
}

const fetchOpenMeteo = async (coords) => {
  const params = new URLSearchParams({
    latitude: coords.lat,
    longitude: coords.lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'dew_point_2m',
      'precipitation',
      'weather_code',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'precipitation',
      'precipitation_probability',
      'pressure_msl',
      'uv_index',
      'visibility',
      'wind_speed_10m',
      'wind_gusts_10m',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'weather_code',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  })
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`)
  if (!response.ok) throw new Error(`Unable to fetch Open-Meteo data (${response.status})`)
  return parseWeather(await response.json())
}

function UnitToggle() {
  return (
    <div className="inline-flex rounded-xl bg-white p-1 text-sm font-bold text-zinc-500 shadow-sm">
      <span className="px-3 py-2">°F</span>
      <span className="rounded-lg bg-zinc-700 px-3 py-2 text-white">°C</span>
    </div>
  )
}

function MetricTile({ label, value, unit, status, children, icon: Icon }) {
  return (
    <div className="rounded-[28px] bg-[#f4f0ee] p-5 text-zinc-800">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-zinc-600">{label}</p>
        {Icon && <Icon size={18} className="text-zinc-500" />}
      </div>
      <div className="mt-2 flex items-end gap-1">
        <span className="text-3xl font-black leading-none">{value}</span>
        {unit && <span className="pb-1 text-sm text-zinc-600">{unit}</span>}
      </div>
      {status && <p className="mt-2 text-sm font-bold text-zinc-800">{status}</p>}
      {children}
    </div>
  )
}

function MiniBars({ value }) {
  return (
    <div className="mt-4 flex h-20 items-end gap-2">
      {[42, 56, 66, 72, 68, 60, 50].map((height, idx) => (
        <span key={idx} className="w-2 rounded-full bg-zinc-300">
          <span
            className="block w-2 rounded-full bg-blue-500"
            style={{ height: `${Math.min(100, value) * (height / 100)}px` }}
          />
        </span>
      ))}
    </div>
  )
}

function ArcGauge({ value, max = 12, color = '#f59e0b' }) {
  const pct = Math.max(0, Math.min(1, value / max))
  const circumference = 138
  return (
    <svg width="92" height="70" viewBox="0 0 92 70" className="mt-3">
      <path d="M 12 58 A 34 34 0 1 1 80 58" fill="none" stroke="#ddd8d5" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M 12 58 A 34 34 0 1 1 80 58"
        fill="none"
        stroke={color}
        strokeDasharray={`${circumference * pct} ${circumference}`}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function WindDial({ speed, gust, direction }) {
  const rotation = `rotate(${direction}deg)`
  return (
    <div className="rounded-[28px] bg-[#f4f0ee] p-6 text-zinc-800">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">Wind</h2>
        <ChevronRight size={20} />
      </div>
      <div className="mt-5 grid grid-cols-[110px_1fr] items-center gap-5">
        <div className="relative h-28 w-28 rounded-full border-[7px] border-zinc-300">
          <span className="absolute left-1/2 top-1 -translate-x-1/2 text-xs text-zinc-500">N</span>
          <span className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-zinc-500">E</span>
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs text-zinc-500">S</span>
          <span className="absolute left-1 top-1/2 -translate-y-1/2 text-xs text-zinc-500">W</span>
          <Navigation
            size={58}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 fill-blue-400 text-blue-400"
            style={{ transform: `translate(-50%, -50%) ${rotation}` }}
          />
        </div>
        <div>
          <p className="text-2xl font-black">{speed}<span className="ml-1 text-sm font-medium text-zinc-500">km/h</span></p>
          <p className="text-sm text-zinc-500">Wind Speed</p>
          <p className="mt-4 text-2xl font-black">{gust}<span className="ml-1 text-sm font-medium text-zinc-500">km/h</span></p>
          <p className="text-sm text-zinc-500">Wind Gust</p>
        </div>
      </div>
      <p className="mt-4 text-sm font-black">Force: {beaufortForce(speed)}</p>
    </div>
  )
}

const Weather = () => {
  const { t, lang } = useLanguage()
  const [location, setLocation] = useState(DEFAULT_LOCATION)
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState([])
  const [hourly, setHourly] = useState(null)
  const [aqi, setAqi] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [riskAdvice, setRiskAdvice] = useState(null)
  const [riskLoading, setRiskLoading] = useState(false)
  const [riskError, setRiskError] = useState(null)
  const [aiLang, setAiLang] = useState(lang)
  const [getAiRiskSummary, setGetAiRiskSummary] = useState(false)
  const [riskSource, setRiskSource] = useState('')

  const fetchWeatherRiskAdvice = async (weatherData) => {
    if (!weatherData?.current) {
      setRiskAdvice(null)
      return
    }

    if (!getAiRiskSummary) {
      setRiskAdvice(null)
      setRiskError(null)
      return
    }

    setRiskLoading(true)
    setRiskError(null)
    setRiskSource('')
    try {
      const response = await fetch('http://localhost:8000/chat/weather-risk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          weather: weatherData,
          lang: aiLang,
          skipAI: false,
        }),
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        setRiskError(data?.error || 'AI risk advice unavailable')
        setRiskAdvice(null)
      } else {
        setRiskAdvice(data.advice)
        setRiskSource(data.source === 'weather_api' ? 'Weather AI' : 'Fallback')
      }
    } catch (error) {
      console.error('Weather risk advice error', error)
      setRiskError('Unable to fetch AI risk advice')
      setRiskAdvice(null)
    } finally {
      setRiskLoading(false)
    }
  }

  const refreshWeather = useCallback(async (coords) => {
    try {
      setLoading(true)
      setError('')
      setRiskAdvice(null)
      setRiskError(null)
      const [weather, airQuality] = await Promise.all([
        fetchOpenMeteo(coords),
        fetchAirQuality(coords).catch(() => null),
      ])

      setCurrent(weather.current)
      setForecast(weather.forecast)
      setHourly(weather.hourly)
      setAqi(airQuality)
      setLastUpdated(new Date())
      localStorage.setItem('krishimitra_weather', JSON.stringify({ weather: weather.raw, aqi: airQuality, location: coords }))
    } catch (err) {
      console.error(err)
      const cached = localStorage.getItem('krishimitra_weather')
      if (cached) {
        const data = JSON.parse(cached)
        const weather = parseWeather(data.weather ?? data)
        setCurrent(weather.current)
        setForecast(weather.forecast)
        setHourly(weather.hourly)
        setAqi(data.aqi ?? null)
        setError('Live weather unavailable. Showing last saved weather.')
      } else {
        setError('Weather data unavailable. Please try again later.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      refreshWeather(DEFAULT_LOCATION)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          name: 'Your Farm',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }
        const placeName = await fetchPlaceName(coords)
        setLocation({ ...coords, name: placeName })
      },
      () => {
        setLocation(DEFAULT_LOCATION)
        setError('Location permission was not allowed. Showing Khed weather.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    )
  }, [refreshWeather])

  useEffect(() => {
    requestLocation()
  }, [requestLocation])

  useEffect(() => {
    refreshWeather(location)
    const intervalId = setInterval(() => refreshWeather(location), REFRESH_MS)
    return () => clearInterval(intervalId)
  }, [location, refreshWeather])

  // Fetch AI risk advice when current weather updates and opt-in is enabled
  useEffect(() => {
    if (getAiRiskSummary && current) {
      fetchWeatherRiskAdvice({ current, forecast })
    }
  }, [current, getAiRiskSummary, aiLang])

  useEffect(() => {
    // keep aiLang in sync if global language changes
    setAiLang(lang)
  }, [lang])

  const todayForecast = forecast[0]
  const hourlyData = useMemo(
    () =>
      hourly?.time?.slice(0, 24).filter((_, idx) => idx % 3 === 0).map((time, idx) => {
        const sourceIndex = idx * 3
        return {
          time: new Date(time).toLocaleTimeString('en-IN', { hour: 'numeric' }),
          temp: Math.round(hourly.temperature_2m?.[sourceIndex] ?? 0),
          rain: Math.round(hourly.precipitation_probability?.[sourceIndex] ?? 0),
        }
      }) || [],
    [hourly]
  )

  const updatedText = lastUpdated
    ? `Updated ${lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
    : loading ? 'Updating live weather...' : 'Live weather'

  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${location.lon - 0.25}%2C${location.lat - 0.18}%2C${location.lon + 0.25}%2C${location.lat + 0.18}&layer=mapnik&marker=${location.lat}%2C${location.lon}`
  const visibility = current?.visibility ?? 0

  const computeLocalRisk = (weather) => {
    if (!weather) return {
      impact: 'Unknown',
      level: 'Low',
      reason: 'No live weather data available yet.',
      action: 'Wait for updated weather and check the fields.',
    }

    const humid = weather.humidity >= 70
    const warm = weather.temperature >= 24
    const rainPossible = weather.rainChance >= 40

    if (humid && warm && rainPossible) {
      return {
        impact: 'High impact',
        level: 'High',
        reason: 'High humidity + warm conditions with rain chance increases fungal disease risk (blight, rust).',
        action: 'Apply fungicide in next 2 days before rain and keep crop canopy dry.',
      }
    }

    if ((humid && warm) || rainPossible) {
      return {
        impact: 'Medium impact',
        level: 'Medium',
        reason: 'Moist conditions may encourage pests or disease. Stay ready to protect crops.',
        action: 'Monitor crops closely and plan preventive spraying.',
      }
    }

    return {
      impact: 'Low impact',
      level: 'Low',
      reason: 'Current weather is not ideal for high pest or disease stress.',
      action: 'Continue routine field scouting and irrigation management.',
    }
  }

  const localRisk = computeLocalRisk(current)
  const farmAdvice = current?.humidity >= 70 && current?.temperature >= 24
    ? 'High humidity: scout fungal disease before evening irrigation.'
    : current?.rainChance >= 50
      ? 'Rain likely: reduce irrigation and protect stored harvest.'
      : 'Good field window: morning irrigation and spraying look workable.'

  return (
    <div className="min-h-screen w-full bg-white px-4 py-6 text-zinc-900 md:px-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-green-700">{t('weather_dashboard')}</p>
            <h1 className="text-2xl font-black tracking-tight md:text-3xl">Smart Farm Weather</h1>
          </div>
          <button
            onClick={requestLocation}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-bold text-white shadow-sm"
          >
            <LocateFixed size={17} /> Use my location
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.85fr)] 2xl:grid-cols-[minmax(620px,1.45fr)_minmax(220px,0.52fr)_minmax(300px,0.62fr)_minmax(300px,0.62fr)]">
          <section className="min-w-0 rounded-[30px] bg-[#f4f0ee] p-5 md:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-lg font-black">
                  <MapPin size={18} className="text-green-700" />
                  <span>{location.name}</span>
                  <span>{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="mt-2 text-sm text-zinc-500">{updatedText}</p>
              </div>
              <UnitToggle />
            </div>

            <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex h-28 w-28 items-center justify-center">
                <WeatherIcon code={current?.conditionCode ?? 0} size={104} />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-6xl font-black leading-none md:text-7xl">{current?.temperature ?? '--'}</span>
                <span className="pb-8 text-3xl font-black">°C</span>
              </div>
              <div className="md:ml-4">
                <p className="text-2xl font-black">{current?.condition ?? 'Loading'}</p>
                <p className="mt-3 text-xl">
                  H{todayForecast?.max ?? '--'}° L{todayForecast?.min ?? '--'}°
                </p>
              </div>
            </div>

            <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
              {forecast.slice(0, 7).map((day, index) => (
                <div
                  key={day.date}
                  className={`min-w-[96px] rounded-2xl p-4 text-center ${index === 0 ? 'bg-white shadow-sm' : ''}`}
                >
                  <p className="text-sm font-bold">{index === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}</p>
                  <div className="mt-3 flex justify-center">
                    <WeatherIcon code={day.code} size={40} />
                  </div>
                  <p className="mt-3 text-sm text-zinc-600">{day.max}° {day.min}°</p>
                </div>
              ))}
            </div>

            <div className="mt-8 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData} margin={{ top: 10, right: 8, bottom: 0, left: -24 }}>
                  <defs>
                    <linearGradient id="weatherTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%" stopColor="#fb7185" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#fef3c7" stopOpacity={0.25} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="rgba(120,113,108,0.18)" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#57534e' }} />
                  <YAxis hide domain={['dataMin - 3', 'dataMax + 3']} />
                  <Tooltip formatter={(value, name) => name === 'temp' ? `${value}°C` : `${value}%`} />
                  <Area type="monotone" dataKey="temp" stroke="#fb7185" strokeWidth={2} fill="url(#weatherTemp)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 text-xs font-bold text-blue-600 md:grid-cols-8">
              {hourlyData.map((item) => (
                <span key={item.time}>
                  <Droplet size={12} className="inline fill-blue-600" /> {item.rain}%
                </span>
              ))}
            </div>
          </section>

          <section className="grid min-w-0 gap-3 rounded-[28px] xl:grid-cols-1 2xl:gap-1">
            <MetricTile label="Visibility" value={visibility} unit="km" status={visibilityLabel(visibility)} icon={Eye}>
              <div className="mt-4 flex justify-end">
                <div className="space-y-2">
                  {[42, 58, 74, 90].map((width) => (
                    <span key={width} className="block h-1.5 rounded-full bg-green-600" style={{ width }} />
                  ))}
                </div>
              </div>
            </MetricTile>
            <MetricTile label="Pressure" value={current?.pressure ?? '--'} unit="mb" status={current?.pressureTrend} icon={Gauge}>
              <div className="mt-4 h-8 rounded-full bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
            </MetricTile>
            <MetricTile label="AQI" value={aqi ?? '--'} status={aqi ? aqiLabel(aqi) : 'Loading'} />
            <MetricTile label="UV" value={current?.uv ?? '--'} status={current ? uvLabel(current.uv) : 'Loading'}>
              <ArcGauge value={current?.uv ?? 0} />
            </MetricTile>
          </section>

          <section className="grid min-w-0 gap-6">
            <WindDial speed={current?.wind ?? 0} gust={current?.windGust ?? 0} direction={current?.windDirection ?? 0} />
            <div className="rounded-[28px] bg-[#f4f0ee] p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">Humidity</h2>
                <ChevronRight size={20} />
              </div>
              <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-5">
                <MiniBars value={current?.humidity ?? 0} />
                <div>
                  <p className="text-3xl font-black">{current?.humidity ?? '--'}%</p>
                  <p className="text-sm text-zinc-500">Humid</p>
                  <p className="mt-4 text-3xl font-black">{current?.dewPoint ?? '--'}°</p>
                  <p className="text-sm text-zinc-500">Dew point</p>
                </div>
              </div>
              <p className="mt-4 text-sm font-black">{farmAdvice}</p>
            </div>
          </section>

          <section className="grid min-w-0 gap-6">
            <div className="relative min-h-[250px] overflow-hidden rounded-[28px] bg-[#dbeafe]">
              <iframe title="farm location map" src={mapSrc} className="h-full min-h-[250px] w-full border-0" loading="lazy" />
              <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-black">
                {current?.temperature ?? '--'}°C
              </div>
              <a
                href={`https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}#map=11/${location.lat}/${location.lon}`}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-4 right-4 rounded-full bg-zinc-950 px-4 py-2 text-sm font-black text-white"
              >
                Larger Map
              </a>
            </div>

            <div className="rounded-[28px] bg-[#f4f0ee] p-6">
              <div className="flex items-center gap-2">
                <Moon size={20} className="text-zinc-700" />
                <h2 className="text-lg font-black">Sun hours</h2>
              </div>
              <div className="mt-5 flex justify-center">
                <svg width="190" height="92" viewBox="0 0 190 92">
                  <path d="M 22 70 Q 95 -20 168 70" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />
                  <path d="M 22 70 Q 95 115 168 70" fill="none" stroke="#ddd8d5" strokeWidth="7" strokeLinecap="round" />
                  <circle cx="58" cy="62" r="8" fill="white" stroke="#ddd8d5" strokeWidth="3" />
                  <circle cx="138" cy="62" r="8" fill="white" stroke="#ddd8d5" strokeWidth="3" />
                </svg>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="whitespace-nowrap text-xl font-black md:text-2xl">{formatTime(current?.sunrise)}</p>
                  <p className="text-sm text-zinc-500">Sunrise</p>
                </div>
                <div>
                  <p className="whitespace-nowrap text-xl font-black md:text-2xl">{formatTime(current?.sunset)}</p>
                  <p className="text-sm text-zinc-500">Sunset</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-4 rounded-[30px] border border-green-200 bg-green-50 p-6 text-zinc-900 md:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-sm font-bold text-green-800 mb-2">Pest & Disease Risk</p>
            <p className="text-2xl font-black text-zinc-900">{localRisk.impact}</p>
            <p className="mt-3 text-sm font-semibold text-zinc-700">Risk level: <span className="text-green-900">{localRisk.level}</span></p>
            <p className="mt-3 text-sm text-zinc-700">{localRisk.reason}</p>
            <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-green-900">{localRisk.action}</p>
          </div>
          <div className="rounded-[26px] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={getAiRiskSummary}
                  onChange={(e) => {
                    setGetAiRiskSummary(e.target.checked)
                    if (e.target.checked && current) {
                      fetchWeatherRiskAdvice({ current, forecast })
                    } else {
                      setRiskAdvice(null)
                      setRiskError(null)
                    }
                  }}
                  className="w-4 h-4 accent-green-600 cursor-pointer"
                />
                <span className="text-sm font-bold text-zinc-900">Get AI risk summary (uses Groq)</span>
              </label>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-bold text-zinc-900">Summary</p>
              <div className="flex items-center gap-2">
                <select
                  value={aiLang}
                  onChange={(e) => {
                    setAiLang(e.target.value)
                    // re-fetch advice immediately for new language if enabled
                    if (getAiRiskSummary && current) fetchWeatherRiskAdvice({ current, forecast })
                  }}
                  className="rounded-md border px-2 py-1 text-xs font-semibold"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="mr">Marathi</option>
                  <option value="te">Telugu</option>
                  <option value="ta">Tamil</option>
                </select>
                {riskLoading && <span className="text-xs font-semibold text-blue-700">Updating...</span>}
                {riskSource && <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">{riskSource}</span>}
              </div>
            </div>
            <div className="mt-4 min-h-[120px] text-sm text-zinc-700">
              {riskError && (
                <p className="text-red-700 font-semibold">{riskError}</p>
              )}
              {riskAdvice ? (
                <p className="whitespace-pre-line">{riskAdvice}</p>
              ) : (
                <p>{getAiRiskSummary && riskLoading ? 'Fetching AI advice based on live weather...' : getAiRiskSummary ? 'AI summary will appear here after live weather loads.' : 'Enable AI risk summary to get personalized farming advice.'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-green-50 px-5 py-4 text-sm text-green-900">
          <p className="font-bold">Live data: Open-Meteo Forecast + Air Quality. Auto-refresh every 5 minutes.</p>
          <button onClick={() => refreshWeather(location)} className="inline-flex items-center gap-2 font-black">
            <RefreshCw size={16} /> Refresh now
          </button>
        </div>
      </div>
    </div>
  )
}

export default Weather
