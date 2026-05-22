import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import '../styles/BookingPage.css'

const BookingPage = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const { flight, passengers, class_type } = location.state || {}

    const [passengerData, setPassengerData] = useState({
        full_name: '',
        phone: '',
        email: '',
        passport: ''
    })

    if (!flight) {
        navigate('/buy-ticket')
        return null
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setPassengerData(prev => ({ ...prev, [name]: value }))
    }

    const totalPrice = flight.display_price * (passengers || 1)

    const handleSubmit = (e) => {
        e.preventDefault()

        const token = localStorage.getItem('token')
        if (!token) {
            alert('Пожалуйста, войдите в аккаунт для бронирования')
            navigate('/login')
            return
        }

        const bookingData = {
            flight: flight,
            passengers: passengers,
            class_type: class_type,
            total_price: totalPrice,
            passenger_details: passengerData
        }

        navigate('/payment', { state: { bookingData } })
    }

    const formatDate = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
    }

    const formatTime = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    }

    const getClassName = (type) => {
        switch (type) {
            case 'economy': return 'Эконом'
            case 'business': return 'Бизнес'
            case 'first': return 'Первый класс'
            default: return 'Эконом'
        }
    }

    return (
        <div className="booking-page">
            <div className="booking-page__card">
                <h2 className="booking-page__title">📋 Оформление билета</h2>

                {/* Информация о рейсе */}
                <div className="booking-page__flight-info">
                    <h3>✈️ Информация о рейсе</h3>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Авиакомпания:</span>
                        <span className="booking-page__info-value">{flight.airline} ({flight.flight_number})</span>
                    </div>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Маршрут:</span>
                        <span className="booking-page__info-value">{flight.from_city} → {flight.to_city}</span>
                    </div>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Дата вылета:</span>
                        <span className="booking-page__info-value">{formatDate(flight.depart_time)}</span>
                    </div>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Время:</span>
                        <span className="booking-page__info-value">{formatTime(flight.depart_time)} → {formatTime(flight.arrive_time)}</span>
                    </div>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Класс:</span>
                        <span className="booking-page__info-value">{getClassName(class_type)}</span>
                    </div>
                    <div className="booking-page__info-row">
                        <span className="booking-page__info-label">Пассажиров:</span>
                        <span className="booking-page__info-value">{passengers}</span>
                    </div>
                    <div className="booking-page__info-total">
                        <span className="booking-page__total-label">Итого к оплате:</span>
                        <span className="booking-page__total-price">{totalPrice.toLocaleString()} ₽</span>
                    </div>
                </div>

                {/* Форма с данными пассажиров */}
                <form className="booking-page__form" onSubmit={handleSubmit}>
                    <h3>👤 Данные пассажиров</h3>

                    <div className="booking-page__field">
                        <label>ФИО пассажира *</label>
                        <input
                            type="text"
                            name="full_name"
                            className="booking-page__input"
                            placeholder="Иванов Иван Иванович"
                            value={passengerData.full_name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="booking-page__field">
                        <label>Телефон *</label>
                        <input
                            type="tel"
                            name="phone"
                            className="booking-page__input"
                            placeholder="+7 900 111 22 33"
                            value={passengerData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="booking-page__field">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            className="booking-page__input"
                            placeholder="ivanov@example.com"
                            value={passengerData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="booking-page__last-field">
                        <label>Номер паспорта *</label>
                        <input
                            type="text"
                            name="passport"
                            className="booking-page__input"
                            placeholder="1234 567890"
                            value={passengerData.passport}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="booking-page__buttons">
                        <button
                            type="button"
                            className="booking-page__btn-back"
                            onClick={() => navigate('/buy-ticket')}
                        >
                            ← Назад к поиску
                        </button>
                        <button
                            type="submit"
                            className="booking-page__btn-submit"
                        >
                            Перейти к оплате →
                        </button>
                    </div>
                </form>

                <p className="booking-page__terms">
                    Нажимая «Перейти к оплате», вы соглашаетесь с условиями бронирования
                </p>
            </div>
        </div>
    )
}

export default BookingPage