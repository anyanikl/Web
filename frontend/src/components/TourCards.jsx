import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const TourCards = () => {
  const navigate = useNavigate()
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:8000/api/tours/')
      .then(res => res.json())
      .then(data => {
        setTours(data.slice(0, 3))  // только первые 3 тура
        setLoading(false)
      })
      .catch(err => {
        console.error('Ошибка:', err)
        setLoading(false)
      })
  }, [])

  const handleTourClick = (tour) => {
    navigate(`/tour/${tour.id}`)
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Загрузка туров...</div>
  }

  if (tours.length === 0) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Нет доступных туров</div>
  }

  return (
    <div className="tours-grid">
      {tours.map(tour => (
        <div key={tour.id} className="tour-card">
          {tour.image ? (
            <img 
              src={tour.image} 
              alt={tour.destination}
              style={{ width: '100%', height: '200px', objectFit: 'cover' }}
            />
          ) : (
            <div className="tour-image">✈️</div>
          )}
          <div className="tour-content">
            <div className="tour-title">{tour.destination}</div>
            <div className="tour-dates">
              {tour.start_date} - {tour.end_date}
            </div>
            <div className="tour-price">
              {parseInt(tour.price).toLocaleString()} ₽
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => navigate(`/tour/${tour.id}`)}
              style={{ width: '100%' }}
          >
                ПОДРОБНЕЕ
          </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TourCards