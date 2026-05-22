import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

const ProfilePage = () => {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [profile, setProfile] = useState(null)
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('profile')
    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        city: '',
        passport: ''
    })

    const isSupport = localStorage.getItem('isSupport') === 'true'

    // Если поддержка — редирект на админку
    useEffect(() => {
        if (isSupport) {
            navigate('/support-admin')
            return
        }
        
        const token = localStorage.getItem('token')
        if (!token) {
            navigate('/login')
            return
        }

        Promise.all([
            api.getCurrentUser(),
            api.getProfile(),
            api.getBookings()
        ]).then(([userData, profileData, bookingsData]) => {
            setUser(userData)
            setProfile(profileData)
            // Нормализуем данные бронирований
            const normalizedBookings = bookingsData
            .filter((booking, index, self) => 
                index === self.findIndex(b => b.id === booking.id)
            )
            .map(booking => ({
                ...booking,
                tour_name: booking.tour_name || booking.flight_details?.destination || `Билет ${booking.flight?.flight_number || ''}`,
                is_tour: !!booking.tour_name,
                is_flight: !!booking.flight
            }))
            setBookings(normalizedBookings)
            if (profileData) {
                setFormData({
                    full_name: profileData.full_name || '',
                    phone: profileData.phone || '',
                    city: profileData.city || '',
                    passport: profileData.passport || ''
                })
            }
            setLoading(false)
        }).catch(err => {
            console.error('Ошибка загрузки профиля:', err)
            setLoading(false)
        })
    }, [navigate, isSupport])

    const handleSave = async () => {
        const result = await api.updateProfile(formData)
        if (result && result.id) {
            setProfile(result)
            setIsEditing(false)
            alert('Данные сохранены!')
        }
    }

    const handlePay = (booking) => {
        // Формируем данные для оплаты
        const bookingData = {
            items: booking.is_tour ? [{
                id: booking.id,
                destination: booking.tour_name,
                price: booking.total_price / (booking.quantity || 1),
                quantity: booking.quantity || 1
            }] : [],
            flight: booking.flight || booking.flight_details,
            passengers: booking.passengers_count || 1,
            total_price: booking.total_price,
            booking_id: booking.id
        }
        navigate('/payment', { state: { bookingData } })
    }

    const handleCancel = async (bookingId) => {
        if (window.confirm('Вы уверены, что хотите отменить бронирование?')) {
            try {
                const token = localStorage.getItem('token')
                const response = await fetch(`http://localhost:8000/api/bookings/${bookingId}/cancel/`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Token ${token}`
                    }
                })
                if (response.ok) {
                    alert('Бронирование отменено')
                    const updated = await api.getBookings()
                    const normalized = updated.map(booking => ({
                        ...booking,
                        tour_name: booking.tour_name || booking.flight_details?.destination || `Билет ${booking.flight?.flight_number || ''}`,
                        is_tour: !!booking.tour_name,
                        is_flight: !!booking.flight
                    }))
                    setBookings(normalized)
                } else {
                    alert('Ошибка при отмене')
                }
            } catch (error) {
                console.error('Ошибка:', error)
                alert('Произошла ошибка')
            }
        }
    }

    const formatDate = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleDateString('ru-RU')
    }

    const getStatusText = (booking) => {
        if (booking.payment_status) return 'Оплачено'
        if (booking.status === 'cancelled') return 'Отменено'
        return '⏳ Ожидает оплаты'
    }

    const getStatusColor = (booking) => {
        if (booking.payment_status) return '#2e7d32'
        if (booking.status === 'cancelled') return '#c62828'
        return '#ed6c02'
    }

    const formatCardNumber = (number) => {
        if (!number) return '**** **** **** ****'
        return number.replace(/(\d{4})(?=\d)/g, '$1 ')
    }

    const getFlightData = (booking) => {
        return booking.flight_details || booking.flight
    }

    if (loading) return <div className="container">Загрузка...</div>

    return (
        <div className="profile-container">
            <div className="profile-card">
                <h2>Личный кабинет</h2>
                
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e2e8f0' }}>
                    <button 
                        onClick={() => setActiveTab('profile')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'profile' ? '2px solid #4a90e2' : 'none',
                            color: activeTab === 'profile' ? '#4a90e2' : '#64748b',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: activeTab === 'profile' ? '600' : '400'
                        }}
                    >
                        👤 Профиль
                    </button>
                    <button 
                        onClick={() => setActiveTab('bookings')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'bookings' ? '2px solid #4a90e2' : 'none',
                            color: activeTab === 'bookings' ? '#4a90e2' : '#64748b',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: activeTab === 'bookings' ? '600' : '400'
                        }}
                    >
                        🛒 История покупок
                    </button>
                </div>

                {activeTab === 'profile' && (
                    <div>
                        <div style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: '20px',
                            padding: '25px',
                            color: 'white',
                            marginBottom: '2rem',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                                <span style={{ fontSize: '14px', opacity: 0.8 }}>SkyWay Airlines</span>
                                <span style={{ fontSize: '20px' }}>✈️</span>
                            </div>
                            <div style={{ fontSize: '20px', letterSpacing: '3px', marginBottom: '20px' }}>
                                {formatCardNumber(profile?.card_number)}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '10px', opacity: 0.7 }}>Держатель карты</div>
                                    <div style={{ fontSize: '14px' }}>{profile?.full_name || user?.username || '—'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '10px', opacity: 0.7 }}>Баланс</div>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                                        {profile?.card_balance?.toLocaleString()} ₽
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px' }}>
                            <h3>Данные аккаунта</h3>
                            <p><strong>Имя пользователя:</strong> {user?.username || 'Не указано'}</p>
                            <p><strong>Email:</strong> {user?.email || 'Не указан'}</p>
                            <p><strong>Номер карты SkyWay:</strong> {formatCardNumber(profile?.card_number)}</p>
                        </div>

                        <h3>Личная информация</h3>
                        {!isEditing ? (
                            <div>
                                <p><strong>ФИО:</strong> {profile?.full_name || 'Не указано'}</p>
                                <p><strong>Телефон:</strong> {profile?.phone || 'Не указан'}</p>
                                <p><strong>Город:</strong> {profile?.city || 'Не указан'}</p>
                                <p><strong>Паспортные данные:</strong> {profile?.passport || 'Не указаны'}</p>
                                <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                                    Редактировать
                                </button>
                            </div>
                        ) : (
                            <div>
                                <div className="form-group">
                                    <label>ФИО</label>
                                    <input 
                                        type="text" 
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Телефон</label>
                                    <input 
                                        type="text" 
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Город</label>
                                    <input 
                                        type="text" 
                                        value={formData.city}
                                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Паспортные данные</label>
                                    <input 
                                        type="text" 
                                        value={formData.passport}
                                        onChange={(e) => setFormData({...formData, passport: e.target.value})}
                                    />
                                </div>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    Сохранить
                                </button>
                                <button className="btn btn-outline" onClick={() => setIsEditing(false)} style={{ marginLeft: '1rem' }}>
                                    Отмена
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'bookings' && (
                    <div>
                        <h3 style={{ marginBottom: '1rem' }}>История бронирований</h3>
                        {bookings.length === 0 ? (
                            <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
                                У вас пока нет бронирований
                            </p>
                        ) : (
                            <div>
                                {bookings.map(booking => {
                                    const flightData = getFlightData(booking)
                                    // Определяем тип: тур или авиабилет
                                    const isTour = !!booking.tour_name && !flightData?.from_city
                                    const itemTitle = isTour 
                                        ? `🏝️ ${booking.tour_name}` 
                                        : `✈️ ${flightData?.from_city || '—'} → ${flightData?.to_city || '—'}`
                                    
                                    return (
                                        <div key={booking.id} style={{
                                            background: '#f8fafc',
                                            borderRadius: '16px',
                                            padding: '1rem',
                                            marginBottom: '1rem',
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                                <div>
                                                    <p style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                                        {itemTitle}
                                                    </p>
                                                    {!isTour && (
                                                        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                            {flightData?.airline || ''} {flightData?.flight_number || ''}
                                                        </p>
                                                    )}
                                                    {!isTour && flightData?.depart_time && (
                                                        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                            Дата вылета: {formatDate(flightData.depart_time)}
                                                        </p>
                                                    )}
                                                    <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                        Забронировано: {formatDate(booking.booking_date)}
                                                    </p>
                                                    <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                        Количество: {booking.quantity || booking.passengers_count || 1}
                                                    </p>
                                                    <p style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#4a90e2', marginTop: '0.25rem' }}>
                                                        {Number(booking.total_price)?.toLocaleString()} ₽
                                                    </p>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                                    <span style={{
                                                        background: getStatusColor(booking) === '#2e7d32' ? '#e8f5e9' : 
                                                                     getStatusColor(booking) === '#c62828' ? '#ffebee' : '#fff3e0',
                                                        color: getStatusColor(booking),
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '20px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '500'
                                                    }}>
                                                        {getStatusText(booking)}
                                                    </span>
                                                    
                                                    {!booking.payment_status && booking.status !== 'cancelled' && (
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            <button 
                                                                onClick={() => handlePay(booking)}
                                                                style={{
                                                                    padding: '0.5rem 1rem',
                                                                    background: '#4a90e2',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '8px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '0.75rem'
                                                                }}
                                                            >
                                                                Оплатить
                                                            </button>
                                                            <button 
                                                                onClick={() => handleCancel(booking.id)}
                                                                style={{
                                                                    padding: '0.5rem 1rem',
                                                                    background: 'white',
                                                                    color: '#c62828',
                                                                    border: '1px solid #c62828',
                                                                    borderRadius: '8px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '0.75rem'
                                                                }}
                                                            >
                                                                Отменить
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ProfilePage