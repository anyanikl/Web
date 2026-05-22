import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const BuyTicketPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    from_city: '',
    to_city: '',
    depart_date: '',
    return_date: '',
    passengers: 1,
    class_type: 'economy'
  })
  const [flights, setFlights] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  // Загружаем все рейсы для фильтрации
  useEffect(() => {
    fetch('http://localhost:8000/api/flights/')
      .then(res => res.json())
      .then(data => setFlights(data))
      .catch(err => console.error('Ошибка загрузки рейсов:', err))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setLoading(true)

    // Фильтруем рейсы по городам и дате
    const results = flights.filter(flight => {
      const matchFrom = flight.from_city.toLowerCase().includes(formData.from_city.toLowerCase())
      const matchTo = flight.to_city.toLowerCase().includes(formData.to_city.toLowerCase())
      const flightDate = flight.depart_time.split('T')[0]
      const matchDate = formData.depart_date ? flightDate === formData.depart_date : true
      return matchFrom && matchTo && matchDate
    })

    // Добавляем цену в зависимости от класса
    const resultsWithPrice = results.map(flight => ({
      ...flight,
      display_price: formData.class_type === 'economy' ? flight.price_economy :
                     formData.class_type === 'business' ? flight.price_business : flight.price_first
    }))

    setSearchResults(resultsWithPrice)
    setSearched(true)
    setLoading(false)
  }

  const handleSelect = (flight) => {
    navigate('/booking', { state: { 
      flight: flight,
      passengers: formData.passengers,
      class_type: formData.class_type
    }})
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('ru-RU')
  }

  const formatTime = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="container">
      {/* Форма поиска */}
      <div className="search-card" style={{ marginTop: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>✈️ Поиск авиабилетов</h2>
        
        <form onSubmit={handleSearch}>
          <div className="form-grid">
            <div className="form-group">
              <label>Откуда</label>
              <input 
                type="text" 
                name="from_city"
                placeholder="Город или аэропорт"
                value={formData.from_city}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Куда</label>
              <input 
                type="text" 
                name="to_city"
                placeholder="Город или аэропорт"
                value={formData.to_city}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Дата вылета</label>
              <input 
                type="date" 
                name="depart_date"
                value={formData.depart_date}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Дата возврата (опционально)</label>
              <input 
                type="date" 
                name="return_date"
                value={formData.return_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="passenger-options" style={{ marginBottom: '1.5rem' }}>
            <select name="passengers" value={formData.passengers} onChange={handleChange}>
              <option value="1">1 пассажир</option>
              <option value="2">2 пассажира</option>
              <option value="3">3 пассажира</option>
              <option value="4">4 пассажира</option>
            </select>
            <select name="class_type" value={formData.class_type} onChange={handleChange}>
              <option value="economy">Эконом</option>
              <option value="business">Бизнес</option>
              <option value="first">Первый класс</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            НАЙТИ БИЛЕТЫ
          </button>
        </form>
      </div>

      {/* Результаты поиска */}
      {searched && (
        <div style={{ marginTop: '3rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>
            🎫 Найдено {searchResults.length} рейсов
          </h3>
          
          {loading && <p>Загрузка...</p>}
          
          {!loading && searchResults.length === 0 && (
            <div className="profile-section" style={{ textAlign: 'center' }}>
              <p>😔 Нет рейсов по вашему запросу</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-gray)' }}>
                Попробуйте изменить город или дату
              </p>
            </div>
          )}

          <div className="flight-list">
            {searchResults.map(flight => (
              <div key={flight.id} className="flight-card">
                <div className="flight-info">
                  <div className="flight-route">
                    ✈️ {flight.airline} ({flight.flight_number})
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold' }}>
                      {formatTime(flight.depart_time)} → {formatTime(flight.arrive_time)}
                    </span>
                    <span style={{ marginLeft: '1rem', color: 'var(--text-gray)' }}>
                      {flight.from_city} → {flight.to_city}
                    </span>
                  </div>
                  <div style={{ marginTop: '0.25rem', color: 'var(--text-gray)', fontSize: '0.75rem' }}>
                    Дата: {formatDate(flight.depart_time)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="flight-price">
                    {flight.display_price?.toLocaleString()} ₽
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-gray)' }}>
                    за 1 пассажира
                  </div>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleSelect(flight)}
                    style={{ marginTop: '0.5rem', width: '100%' }}
                  >
                    ВЫБРАТЬ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default BuyTicketPage