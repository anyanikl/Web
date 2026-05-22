import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../context/CartContext'

const TourPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { addToCart } = useCart()
    const [tour, setTour] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showFullDescription, setShowFullDescription] = useState(false)

    useEffect(() => {
        api.getTour(id).then(data => {
            setTour(data)
            setLoading(false)
        }).catch(err => {
            console.error('Ошибка загрузки тура:', err)
            setLoading(false)
        })
    }, [id])

    const formatDate = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
    }

    const getCategoryName = (category) => {
        const categories = {
            active: '🏔️ Активный отдых',
            romantic: '❤️ Романтика',
            beach: '🏖️ Пляжный отдых',
            city: '🏙️ Городской туризм',
            wellness: '🧘 Велнес и здоровье',
            culture: '🎭 Культура и искусство'
        }
        return categories[category] || '✈️ Путешествие'
    }

    const handleAddToCart = () => {
        addToCart(tour)
        navigate('/cart')
    }

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>
                Загрузка тура...
            </div>
        )
    }

    if (!tour) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>
                <h2>Тур не найден</h2>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    Вернуться на главную
                </button>
            </div>
        )
    }

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <button 
                onClick={() => navigate(-1)} 
                style={{
                    background: 'none',
                    border: 'none',
                    color: '#4a90e2',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}
            >
                ← Назад
            </button>

            <div style={{
                background: 'white',
                borderRadius: '32px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                overflow: 'hidden'
            }}>
                {/* Изображение тура */}
                {tour.image ? (
                    <img 
                        src={tour.image} 
                        alt={tour.destination}
                        style={{
                            width: '100%',
                            height: '400px',
                            objectFit: 'cover'
                        }}
                    />
                ) : (
                    <div style={{
                        width: '100%',
                        height: '400px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '4rem',
                        color: 'white'
                    }}>
                        ✈️
                    </div>
                )}

                {/* Содержимое */}
                <div style={{ padding: '2rem' }}>
                    {/* Категория */}
                    <div style={{ marginBottom: '1rem' }}>
                        <span style={{
                            background: '#e8f4f8',
                            color: '#4a90e2',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                        }}>
                            {getCategoryName(tour.category)}
                        </span>
                    </div>

                    {/* Название */}
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#1e293b' }}>
                        {tour.destination}
                    </h1>

                    {/* Даты и цена */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        padding: '1rem',
                        background: '#f8fafc',
                        borderRadius: '20px',
                        marginBottom: '2rem'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Даты тура</div>
                            <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>
                                {formatDate(tour.start_date)} — {formatDate(tour.end_date)}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                                {Math.ceil((new Date(tour.end_date) - new Date(tour.start_date)) / (1000 * 60 * 60 * 24))} дней
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Стоимость</div>
                            <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#4a90e2' }}>
                                {parseInt(tour.price).toLocaleString()} ₽
                            </div>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>за человека</div>
                        </div>
                    </div>

                    {/* Описание */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#1e293b' }}>
                             Описание тура
                        </h2>
                        <div style={{ 
                            color: '#475569', 
                            lineHeight: '1.6',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {showFullDescription || tour.description.length <= 500 ? (
                                <p>{tour.description}</p>
                            ) : (
                                <>
                                    <p>{tour.description.substring(0, 500)}...</p>
                                    <button 
                                        onClick={() => setShowFullDescription(true)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#4a90e2',
                                            cursor: 'pointer',
                                            marginTop: '0.5rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        Читать полностью →
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Кнопки действий */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <button 
                            className="btn btn-primary"
                            onClick={handleAddToCart}
                            style={{ padding: '1rem 2rem' }}
                        >
                            Добавить в корзину
                        </button>
                        <button 
                            className="btn btn-outline"
                            onClick={() => navigate('/')}
                            style={{ padding: '1rem 2rem' }}
                        >
                            ← На главную
                        </button>
                    </div>

                    {/* Дополнительная информация */}
                    <div style={{
                        marginTop: '2rem',
                        padding: '1rem',
                        background: '#f8fafc',
                        borderRadius: '16px',
                        fontSize: '0.875rem',
                        color: '#64748b'
                    }}>
                        <p>📞 По вопросам бронирования: +7 900 000 00 00</p>
                        <p>✉️ Или напишите нам в чат поддержки</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TourPage