import React, { useState, useEffect } from 'react'

const CookieConsent = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent')
    if (!consent) {
      setVisible(true)
    }
  }, [])

  const acceptCookies = () => {
    localStorage.setItem('cookieConsent', 'true')
    setVisible(false)
    console.log('Cookies accepted')
  }

  if (!visible) return null

  return (
    <div className="cookie-consent">
      <span>
        На сайте используются cookies. Продолжая использовать сайт, ты принимаешь условия
      </span>
      <button onClick={acceptCookies}>OK</button>
    </div>
  )
}

export default CookieConsent