import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const SearchResults = () => {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('all')
  
  const flights = [
    { id: 1, airline: 'SU 1234', route: 'Москва → Сочи', depart: '10:00', arrive: '12:00', price: 5000 },
    { id: 2, airline: 'S7 5678', route: 'Москва → Сочи', depart: '15:00', arrive: '17:00', price: 6500 },
  ]

  return (
    <div>
      <div className="results-header">
        <div className="container" style={{ padding: '0' }}>
          <h2>Результаты поиска</h2>
          <div className="filters">
            <button className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`} onClick={() => setActiveFilter('all')}>Все</button>
            <button className={`filter-btn ${activeFilter === 'morning' ? 'active' : ''}`} onClick={() => setActiveFilter('morning')}>Утро</button>
            <button className={`filter-btn ${activeFilter === 'day' ? 'active' : ''}`} onClick={() => setActiveFilter('day')}>День</button>
            <button className={`filter-btn ${activeFilter === 'evening' ? 'active' : ''}`} onClick={() => setActiveFilter('evening')}>Вечер</button>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="flight-list">
          {flights.map(flight => (
            <div key={flight.id} className="flight-card">
              <div className="flight-info">
                <div className="flight-route">✈️ {flight.airline} • {flight.route}</div>
                <div className="flight-time">{flight.depart} → {flight.arrive}</div>
              </div>
              <div className="flight-price">{flight.price.toLocaleString()} ₽</div>
              <button className="btn btn-primary" onClick={() => navigate(`/booking/${flight.id}`)}>ВЫБРАТЬ</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SearchResults