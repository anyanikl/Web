import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'

const categoryNames = {
    active: 'Активный отдых',
    romantic: 'Романтика',
    beach: 'Пляжный отдых',
    city: 'Городской туризм',
    wellness: 'Велнес и здоровье',
    culture: 'Культура и искусство'
}

const ToursByCategoryPage = () => {
    const { category } = useParams()
    const navigate = useNavigate()
    const [tours, setTours] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.getTours().then(allTours => {
            const filtered = allTours.filter(t => t.category === category)
            setTours(filtered)
            setLoading(false)
        })
    }, [category])

    if (loading) return <div className="container">Загрузка...</div>

    return (
        <div className="container">
            <h2 style={{ marginBottom: '1rem' }}>{categoryNames[category] || category}</h2>
            <div className="tours-grid">
                {tours.map(tour => (
                    <div key={tour.id} className="tour-card">
                        {tour.image ? (
                            <img src={tour.image} alt={tour.destination} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                        ) : (
                            <div className="tour-image">✈️</div>
                        )}
                        <div className="tour-content">
                            <div className="tour-title">{tour.destination}</div>
                            <div className="tour-dates">{tour.start_date} - {tour.end_date}</div>
                            <div className="tour-price">{parseInt(tour.price).toLocaleString()} ₽</div>
                            <button className="btn btn-primary" onClick={() => navigate(`/tour/${tour.id}`)} style={{ width: '100%' }}>ПОДРОБНЕЕ</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ToursByCategoryPage