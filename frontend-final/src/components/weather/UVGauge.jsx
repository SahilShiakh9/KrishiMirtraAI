import React from 'react'

export function UVGauge({ value }) {
  const max = 12
  const pct = Math.min(value / max, 1)
  const angle = pct * 180 - 90
  const rad = (angle * Math.PI) / 180
  const nx = 60 + 45 * Math.cos(rad)
  const ny = 60 + 45 * Math.sin(rad)

  const getColor = (v) => {
    if (v >= 8) return '#DC2626'
    if (v >= 6) return '#EA580C'
    if (v >= 3) return '#D97706'
    return '#16A34A'
  }

  const getLabel = (v) => {
    if (v >= 8) return 'Very High'
    if (v >= 6) return 'High'
    if (v >= 3) return 'Moderate'
    return 'Low'
  }

  const color = getColor(value)
  const label = getLabel(value)

  return (
    <div style={{background:'white', borderRadius:'12px', border:'1px solid #E2E8F0', padding:'16px', textAlign:'center'}}>
      <p style={{fontSize:'13px', color:'#64748B', marginBottom:'4px'}}>UV Index</p>
      <svg width="120" height="70" viewBox="0 0 120 70">
        <path d="M 10 65 A 50 50 0 0 1 110 65" fill="none" stroke="#E2E8F0" strokeWidth="8" strokeLinecap="round" />
        <path d={`M 10 65 A 50 50 0 0 1 ${nx} ${ny}`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
        <text x="60" y="55" textAnchor="middle" fontSize="20" fontWeight="600" fill={color}>{value}</text>
      </svg>
      <p style={{fontSize:'13px', fontWeight:'500', color}}>{label}</p>
    </div>
  )
}
