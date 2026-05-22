import React, { useState } from 'react'

const Profile = () => {
  const [activeTab, setActiveTab] = useState('data')
  const [profileData, setProfileData] = useState({
    fullName: 'Николаева Анна Олеговна',
    email: 'nikolaeva@mail.ru',
    phone: '+7 900 111 11 11',
    city: 'Казань',
    passport: '16710084 / Классическая',
    airlineCard: '16710084 / Классическая'
  })

  const activeTrips = [
    { id: 1, route: 'Москва → Сочи', date: '10.02.2025', status: 'Подтвержден' }
  ]

  const historyTrips = [
    { id: 2, route: 'Москва → Санкт-Петербург', date: '01.12.2024', status: 'Завершен' }
  ]

  const handleSave = () => {
    console.log('Saving profile:', profileData)
    alert('Данные сохранены!')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="profile-section">
      <div className="profile-tabs">
        <button 
          className={`tab-btn ${activeTab === 'data' ? 'active' : ''}`}
          onClick={() => setActiveTab('data')}
        >
          Личные данные
        </button>
        <button 
          className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Активные поездки
        </button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          История поездок
        </button>
      </div>

      <div className={`tab-content ${activeTab === 'data' ? 'active' : ''}`}>
        <div className="profile-form">
          <div className="form-group">
            <label>Фамилия, имя, отчество</label>
            <input 
              type="text" 
              name="fullName"
              value={profileData.fullName}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>E-mail</label>
            <input 
              type="email" 
              name="email"
              value={profileData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Номер телефона</label>
            <input 
              type="tel" 
              name="phone"
              value={profileData.phone}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Город</label>
            <input 
              type="text" 
              name="city"
              value={profileData.city}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Паспортные данные</label>
            <input 
              type="text" 
              name="passport"
              value={profileData.passport}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Карта AirLines</label>
            <input 
              type="text" 
              name="airlineCard"
              value={profileData.airlineCard}
              onChange={handleInputChange}
            />
          </div>
          <div className="checkbox-group">
            <label>
              <input type="checkbox" /> I accept the terms
            </label>
            <a href="/terms">Read our T&Cs</a>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleSave} style={{ marginTop: '2rem' }}>
          Save / Сохранить
        </button>
      </div>

      <div className={`tab-content ${activeTab === 'active' ? 'active' : ''}`}>
        {activeTrips.map(trip => (
          <div key={trip.id} className="flight-card">
            <div className="flight-info">
              <div className="flight-route">{trip.route}</div>
              <div className="flight-time">{trip.date} • Статус: {trip.status}</div>
            </div>
            <button className="btn btn-outline">Подробнее</button>
          </div>
        ))}
      </div>

      <div className={`tab-content ${activeTab === 'history' ? 'active' : ''}`}>
        {historyTrips.map(trip => (
          <div key={trip.id} className="flight-card">
            <div className="flight-info">
              <div className="flight-route">{trip.route}</div>
              <div className="flight-time">{trip.date} • Статус: {trip.status}</div>
            </div>
            <button className="btn btn-outline">Повторить</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Profile