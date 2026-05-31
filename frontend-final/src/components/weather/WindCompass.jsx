import React from 'react'

export function WindCompass({ speed, direction, gust }) {
  const rad = (direction * Math.PI) / 180
  const needleX = 60 + 40 * Math.sin(rad)
  const needleY = 60 - 40 * Math.cos(rad)
  const color = speed > 40 ? '#DC2626' : speed > 20 ? '#D97706' : '#16A34A'

  return (
    <div style={{background:'white', borderRadius:'12px', border:'1px solid #E2E8F0', padding:'16px', textAlign:'center'}}>
      <p style={{fontSize:'13px', color:'#64748B', marginBottom:'8px'}}>Wind</p>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="55" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="60" cy="60" r="45" fill="none" stroke="#E2E8F0" strokeWidth="0.5" />
        {['N','E','S','W'].map((d, i) => {
          const a = i * 90 * Math.PI / 180
          return (
            <text
              key={d}
              x={60 + 50 * Math.sin(a)}
              y={64 - 50 * Math.cos(a)}
              textAnchor="middle"
              fontSize="11"
              fontWeight="500"
              fill="#94A3B8"
            >
              {d}
            </text>
          )
        })}
        <line x1="60" y1="60" x2={needleX} y2={needleY} stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="60" r="4" fill={color} />
        <circle cx={needleX} cy={needleY} r="6" fill={color} opacity="0.3" />
      </svg>
      <p style={{fontSize:'22px', fontWeight:'600', color}}>{speed} km/h</p>
      <p style={{fontSize:'12px', color:'#94A3B8'}}>Gust {gust} km/h</p>
    </div>
  )
}
