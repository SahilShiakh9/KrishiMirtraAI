import React, { useEffect } from 'react'
import Hero from '@/components/Hero'
import { useLocation, useNavigate } from 'react-router-dom'

const Home = () => {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const targetId = location.state?.scrollTo
    if (targetId) {
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      navigate('/', { replace: true, state: {} })
    }
  }, [location, navigate])

  return (
    <div>
      <Hero/>
    </div>
  )
}

export default Home
