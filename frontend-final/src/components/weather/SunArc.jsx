import React from 'react'

export function SunArc({ sunrise, sunset }) {
  const toMinutes = (timeStr) => {
    const d = new Date(timeStr)
    return Number.isNaN(d.getTime()) ? 0 : d.getHours() * 60 + d.getMinutes()
  }
  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const riseMin = toMinutes(sunrise)
  const setMin = toMinutes(sunset)
  const pct = setMin > riseMin ? Math.max(0, Math.min(1, (nowMinutes - riseMin) / (setMin - riseMin))) : 0
  const sunAngle = pct * 180 - 180
  const rad = (sunAngle * Math.PI) / 180
  const sx = 60 + 50 * Math.cos(rad)
  const sy = 65 + 50 * Math.sin(rad)

  const fmt = (timeStr) => {
    const d = new Date(timeStr)
    return Number.isNaN(d.getTime())
      ? '--:--'
      : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  const daylight = setMin > riseMin ? setMin - riseMin : 0

  return (
    <div style={{background:'white', borderRadius:'12px', border:'1px solid #E2E8F0', padding:'16px', textAlign:'center'}}>
      <p style={{fontSize:'13px', color:'#64748B', marginBottom:'4px'}}>Sun hours</p>
      <svg width="130" height="75" viewBox="0 0 130 75">
        <path d="M 10 68 A 55 55 0 0 1 120 68" fill="none" stroke="#FDE68A" strokeWidth="3" />
        <circle cx={sx} cy={sy} r="8" fill="#F59E0B" />
        <text x="10" y="76" fontSize="10" fill="#94A3B8">{fmt(sunrise)}</text>
        <text x="120" y="76" fontSize="10" fill="#94A3B8" textAnchor="end">{fmt(sunset)}</text>
      </svg>
      <p style={{fontSize:'11px', color:'#94A3B8'}}>
        {Math.floor(daylight / 60)}h {daylight % 60}m daylight
      </p>
    </div>
  )
}
