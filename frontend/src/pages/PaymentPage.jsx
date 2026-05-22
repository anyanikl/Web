import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const PaymentPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { bookingData } = location.state || {}

  const [paymentMethod, setPaymentMethod] = useState('card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [processing, setProcessing] = useState(false)

  if (!bookingData) {
    navigate('/')
    return null
  }

  const handlePayment = async (e) => {
    e.preventDefault()
    setProcessing(true)

    // Имитация оплаты
    setTimeout(() => {
      setProcessing(false)
      navigate('/payment-success', { state: { bookingData } })
    }, 2000)
  }

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    }
    return value
  }

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  // Определяем тип заказа: тур или авиабилет
  const isFlight = !!bookingData.flight
  const isTour = !!bookingData.items && bookingData.items.length > 0

  // Получаем название маршрута/тура
  const getOrderTitle = () => {
    if (isFlight) {
      return `✈️ ${bookingData.flight?.from_city || 'Москва'} → ${bookingData.flight?.to_city || '—'}`
    }
    if (isTour && bookingData.items.length === 1) {
      return `🏝️ Тур: ${bookingData.items[0].destination}`
    }
    if (isTour && bookingData.items.length > 1) {
      return `🏝️ ${bookingData.items.length} тура`
    }
    return 'Заказ'
  }

  const getOrderDetails = () => {
    if (isFlight) {
      return {
        title: 'Информация о рейсе',
        rows: [
          { label: 'Маршрут', value: `${bookingData.flight?.from_city || 'Москва'} → ${bookingData.flight?.to_city || '—'}` },
          { label: 'Авиакомпания', value: bookingData.flight?.airline || '—' },
          { label: 'Пассажиров', value: bookingData.passengers || 1 }
        ]
      }
    }
    if (isTour) {
      return {
        title: 'Ваши туры',
        rows: bookingData.items.map(item => ({
          label: item.destination,
          value: `${item.quantity} шт. × ${parseInt(item.price).toLocaleString()} ₽`
        }))
      }
    }
    return { title: 'Детали заказа', rows: [] }
  }

  const orderDetails = getOrderDetails()

  return (
    <div className="container" style={{ minHeight: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        maxWidth: '550px',
        width: '100%',
        background: 'white',
        borderRadius: '32px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        padding: '2rem'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '1.75rem' }}>💳 Оплата</h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '1.5rem' }}>{getOrderTitle()}</p>
        
        {/* Информация о заказе */}
        <div style={{ 
          background: '#f8fafc', 
          padding: '1.25rem', 
          borderRadius: '20px',
          marginBottom: '1.5rem'
        }}>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>{orderDetails.title}</h3>
          {orderDetails.rows.map((row, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: '#64748b' }}>{row.label}:</span>
              <span style={{ fontWeight: '500' }}>{row.value}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0', marginTop: '0.5rem' }}>
            <span style={{ fontWeight: '600' }}>Итого к оплате:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#4a90e2' }}>
              {bookingData.total_price?.toLocaleString()} ₽
            </span>
          </div>
        </div>

        {/* Форма оплаты */}
        <form onSubmit={handlePayment}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Способ оплаты</label>
            <select 
              value={paymentMethod} 
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.875rem', 
                borderRadius: '16px', 
                border: '1px solid #e2e8f0',
                fontSize: '1rem',
                background: 'white'
              }}
            >
              <option value="card">💳 Банковская карта</option>
              <option value="sbp">📱 СБП (Система быстрых платежей)</option>
              <option value="apple">🍏 Apple Pay</option>
            </select>
          </div>

          {paymentMethod === 'card' && (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Номер карты</label>
                <input 
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength="19"
                  required
                  style={{ 
                    width: '100%', 
                    padding: '0.875rem', 
                    borderRadius: '16px', 
                    border: '1px solid #e2e8f0',
                    fontSize: '1rem'
                  }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Срок действия</label>
                  <input 
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    maxLength="5"
                    required
                    style={{ 
                      width: '100%', 
                      padding: '0.875rem', 
                      borderRadius: '16px', 
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>CVV</label>
                  <input 
                    type="password"
                    placeholder="123"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength="4"
                    required
                    style={{ 
                      width: '100%', 
                      padding: '0.875rem', 
                      borderRadius: '16px', 
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem'
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {paymentMethod === 'sbp' && (
            <div style={{ 
              background: '#f8fafc', 
              textAlign: 'center', 
              padding: '1.5rem', 
              borderRadius: '20px' 
            }}>
              <p>📱 Отсканируйте QR-код в приложении банка</p>
              <div style={{ 
                width: '160px', 
                height: '160px', 
                background: '#1e293b', 
                margin: '1rem auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                borderRadius: '24px',
                fontSize: '0.875rem'
              }}>
                QR-КОД
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Сканируйте код в приложении банка</p>
            </div>
          )}

          <button 
            type="submit" 
            disabled={processing}
            style={{
              width: '100%',
              marginTop: '1.5rem',
              padding: '1rem',
              background: processing ? '#94a3b8' : '#4a90e2',
              color: 'white',
              border: 'none',
              borderRadius: '40px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: processing ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s'
            }}
          >
            {processing ? 'Обработка...' : `Оплатить ${bookingData.total_price?.toLocaleString()} ₽`}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: '#94a3b8', marginTop: '1rem' }}>
          Безопасная оплата. Данные шифруются.
        </p>
      </div>
    </div>
  )
}

export default PaymentPage