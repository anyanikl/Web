import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const ToursListPage = () => {
  const navigate = useNavigate()
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:8000/api/tours/')
      .then(res => res.json())
      .then(data => {
        setTours(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Ошибка загрузки туров:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="container">Загрузка туров...</div>
  }

  return (
    <div>
      <div className="container">
        <h2 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Все туры</h2>
        {tours.length === 0 ? (
          <p>Нет доступных туров</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem'
          }}>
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
        )}
      </div>
    </div>
  )
}

export default ToursListPage