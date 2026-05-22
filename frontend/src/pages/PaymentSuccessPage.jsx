import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'

const PaymentSuccessPage = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const { bookingData } = location.state || {}
    const [saved, setSaved] = useState(false)
    const hasRun = useRef(false)

    useEffect(() => {
        const saveBooking = async () => {
            if (hasRun.current) return
            hasRun.current = true
            
            if (!bookingData || saved) return

            const token = localStorage.getItem('token')
            if (!token) {
                navigate('/login')
                return
            }

            try {
                // Проверяем существующие бронирования
                const existingResponse = await fetch('http://localhost:8000/api/bookings/', {
                    headers: { 'Authorization': `Token ${token}` }
                })
                const existingBookings = await existingResponse.json()
                
                const fiveMinutesAgo = new Date()
                fiveMinutesAgo.setMinutes(fiveMinutesAgo.getMinutes() - 5)
                
                // Получаем название тура
                const tourName = bookingData.items?.[0]?.destination || 
                                 bookingData.tour_name || 
                                 'Тур'
                
                const isDuplicate = existingBookings.some(b => 
                    b.total_price === bookingData.total_price && 
                    b.tour_name === tourName &&
                    new Date(b.booking_date) > fiveMinutesAgo
                )
                
                if (isDuplicate) {
                    console.log('Бронирование уже существует, пропускаем')
                    setSaved(true)
                    return
                }

                // Создаём бронирование
                const requestBody = {
                    tour_name: tourName,
                    quantity: bookingData.items?.[0]?.quantity || 1,
                    total_price: bookingData.total_price,
                    status: 'paid',
                    payment_status: true
                }

                console.log('Отправляем данные:', requestBody)

                const response = await fetch('http://localhost:8000/api/bookings/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${token}`
                    },
                    body: JSON.stringify(requestBody)
                })

                if (response.ok) {
                    const result = await response.json()
                    console.log('Бронирование создано:', result)
                    setSaved(true)
                    localStorage.removeItem('cart')
                    window.dispatchEvent(new Event('cartUpdated'))
                } else {
                    const error = await response.json()
                    console.error('Ошибка создания бронирования:', error)
                    if (response.status === 400) {
                        setSaved(true)
                    }
                }
            } catch (error) {
                console.error('Ошибка:', error)
            }
        }

        saveBooking()
    }, [bookingData, saved, navigate])

    if (!bookingData) {
        navigate('/')
        return null
    }

    const bookingNumber = `SKY-${bookingData.booking_id || Date.now()}`
    const tourName = bookingData.items?.[0]?.destination || '—'

    return (
        <div className="container" style={{ minHeight: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
                maxWidth: '500px',
                width: '100%',
                background: 'white',
                borderRadius: '32px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                padding: '2rem',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '80px',
                    height: '80px',
                    background: '#e8f5e9',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem auto'
                }}>
                    <span style={{ fontSize: '2.5rem' }}>✅</span>
                </div>
                <h2 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>Оплата прошла успешно!</h2>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Ваш заказ оплачен. Подтверждение отправлено на email.</p>
                <div style={{
                    background: '#f8fafc',
                    padding: '1rem',
                    borderRadius: '20px',
                    marginBottom: '1.5rem',
                    textAlign: 'left'
                }}>
                    <h4 style={{ marginBottom: '0.75rem', color: '#1e293b' }}>📧 Детали бронирования</h4>
                    <p><strong>Номер заказа:</strong> {bookingNumber}</p>
                    <p><strong>Тур:</strong> {tourName}</p>
                    <p><strong>Количество:</strong> {bookingData.items?.[0]?.quantity || 1}</p>
                    <p><strong>Сумма:</strong> {bookingData.total_price?.toLocaleString()} ₽</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button onClick={() => navigate('/profile')} className="btn btn-primary">
                        Личный кабинет
                    </button>
                    <button onClick={() => navigate('/')} className="btn btn-outline">
                        На главную
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PaymentSuccessPage