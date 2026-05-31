import React from 'react'

export function WeatherIcon({ code, isDay = true, size = 48 }) {
  if (code === 0 && isDay) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="10" fill="#F59E0B" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <line key={i}
          x1={24 + 14 * Math.cos(angle * Math.PI / 180)}
          y1={24 + 14 * Math.sin(angle * Math.PI / 180)}
          x2={24 + 18 * Math.cos(angle * Math.PI / 180)}
          y2={24 + 18 * Math.sin(angle * Math.PI / 180)}
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )

  if (code === 0 && !isDay) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <path d="M28 10 A14 14 0 1 0 28 38 A10 10 0 1 1 28 10Z" fill="#94A3B8" />
    </svg>
  )

  if (code <= 2) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <circle cx="20" cy="22" r="8" fill="#F59E0B" opacity={isDay ? 1 : 0.3} />
      <ellipse cx="26" cy="28" rx="12" ry="8" fill="white" stroke="#CBD5E1" strokeWidth="1" />
      <ellipse cx="18" cy="30" rx="8" ry="6" fill="white" stroke="#CBD5E1" strokeWidth="1" />
    </svg>
  )

  if (code === 3) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="24" rx="14" ry="9" fill="#94A3B8" />
      <ellipse cx="16" cy="28" rx="8" ry="6" fill="#94A3B8" />
      <ellipse cx="32" cy="28" rx="8" ry="6" fill="#94A3B8" />
    </svg>
  )

  if (code <= 49) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="24" rx="16" ry="10" fill="#CBD5E1" />
      <ellipse cx="18" cy="28" rx="10" ry="5" fill="#E2E8F0" />
      <ellipse cx="30" cy="28" rx="10" ry="5" fill="#E2E8F0" />
    </svg>
  )

  if (code <= 59) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="18" rx="14" ry="9" fill="#94A3B8" />
      <ellipse cx="16" cy="22" rx="8" ry="6" fill="#94A3B8" />
      {[22, 28, 34].map((x, i) => (
        <line key={i} x1={x} y1={32} x2={x - 2} y2={38} stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  )

  if (code <= 69 || (code >= 80 && code <= 84)) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="18" rx="14" ry="9" fill="#94A3B8" />
      <ellipse cx="16" cy="22" rx="8" ry="6" fill="#94A3B8" />
      {[[18, 32], [24, 36], [30, 32], [21, 38], [27, 38]].map(([x, y], i) => (
        <line key={i} x1={x} y1={y} x2={x - 2} y2={y + 5} stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  )

  if (code >= 95) return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="16" rx="14" ry="9" fill="#6B7280" />
      <polygon points="26,24 20,34 24,34 22,44 30,30 26,30" fill="#FCD34D" />
    </svg>
  )

  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <ellipse cx="24" cy="24" rx="14" ry="9" fill="#94A3B8" />
      <ellipse cx="16" cy="26" rx="8" ry="6" fill="#94A3B8" />
    </svg>
  )
}
