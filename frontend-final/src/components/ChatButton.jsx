import React, { useState } from 'react'
import ChatWidget from './ChatWidget'

export default function ChatButton(){
  const [open, setOpen] = useState(false)

  return (
    <>
      <div onClick={() => setOpen(true)} title="किसान सहायक" style={{position:'fixed', right:20, bottom:20, zIndex:1000}}>
        <div style={{width:56,height:56,borderRadius:28,background:'#16a34a',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',cursor:'pointer',boxShadow:'0 4px 12px rgba(0,0,0,0.15)'}}>
          🌾
        </div>
      </div>
      {open && <ChatWidget onClose={() => setOpen(false)} />}
    </>
  )
}
