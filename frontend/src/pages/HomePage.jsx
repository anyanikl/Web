import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchForm from '../components/SearchForm'
import TourCards from '../components/TourCards'
import PreferenceTours from '../components/PreferenceTours'
import CookieConsent from '../components/CookieConsent'

const HomePage = () => {
  const navigate = useNavigate()
  const preferencesRef = useRef(null)

  // Эффект для движения градиента под мышкой
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100
      const y = (e.clientY / window.innerHeight) * 100
      document.body.style.background = `radial-gradient(circle at ${x}% ${y}%, 
        rgba(232,244,248,0.8) 0%,
        rgba(240,230,246,0.6) 25%,
        rgba(255,230,240,0.7) 50%,
        rgba(230,247,230,0.6) 75%,
        rgba(232,244,248,0.8) 100%)`
    }
    
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const handleSearch = (searchData) => {
    console.log('Search initiated:', searchData)
    navigate('/results')
  }

  const handleToursClick = () => {
    navigate('/tours')
  }

  const scrollToPreferences = () => {
    const element = preferencesRef.current
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - 80 // отступ сверху 80px
    
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    })
}

  return (
    <div>
      <div className="hero">
        <h1 className="gradient-text">Ваш путь к приключениям начинается здесь</h1>
        <div className="hero-buttons">
          <button 
            className="btn btn-outline" 
            onClick={() => navigate('/buy-ticket')}
          >
            Купить авиабилет
          </button>
          <button 
            className="btn btn-primary" 
            onClick={scrollToPreferences}
          >
            Посмотреть туры по предпочтениям
          </button>
        </div>
      </div>
      
      <div className="container">
        <SearchForm onSearch={handleSearch} />
        
        <div style={{ marginTop: '4rem' }}>
          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}
          >
            <h2 className="gradient-text">БЛИЖАЙШИЕ ТУРЫ</h2>
            <span 
              style={{ 
                color: 'var(--primary)', 
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer'
              }}
              onClick={handleToursClick}
            >
              Смотреть все →
            </span>
          </div >
          <TourCards />
        </div>

        <div ref={preferencesRef} style={{ marginTop: '5rem', marginBottom: '3rem' }}>
          <h2 className="gradient-text" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            ТУРЫ ПО ПРЕДПОЧТЕНИЯМ
          </h2>
          <p style={{ 
            textAlign: 'center', 
            color: 'var(--text-gray)',
            marginBottom: '2rem'
          }}>
            Выберите тип путешествия, и мы подберём идеальный вариант
          </p>
          <PreferenceTours />
        </div>
      </div>
      <CookieConsent />
    </div>
  )
}

export default HomePage