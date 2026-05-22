import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

const CartPage = () => {
    const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart()
    const navigate = useNavigate()

    const handleCheckout = () => {
        if (cartItems.length === 0) return
        
        const bookingData = {
            items: cartItems.map(item => ({
                id: item.id,
                destination: item.destination,
                price: item.price,
                quantity: item.quantity,
                start_date: item.start_date,
                end_date: item.end_date
            })),
            total_price: getTotalPrice(),
            booking_id: Date.now()
        }
        
        console.log('📦 Отправляем в оплату:', bookingData)
        navigate('/payment', { state: { bookingData } })
    }

    if (cartItems.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>
                <h2>🛒 Корзина пуста</h2>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    Перейти к турам
                </button>
            </div>
        )
    }

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h2>🛒 Корзина </h2>
            {cartItems.map(item => (
                <div key={item.id} className="flight-card" style={{ marginBottom: '1rem' }}>
                    <div>
                        <h3>{item.destination}</h3>
                        <p>{item.start_date} — {item.end_date}</p>
                        <p>{parseInt(item.price).toLocaleString()} ₽</p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                            style={{ width: '60px', padding: '0.5rem' }}
                        />
                        <button onClick={() => removeFromCart(item.id)} className="btn btn-outline">
                            Удалить
                        </button>
                    </div>
                </div>
            ))}
            <div style={{ textAlign: 'right', marginTop: '2rem' }}>
                <h3>Итого: {getTotalPrice().toLocaleString()} ₽</h3>
                <button className="btn btn-primary" onClick={handleCheckout}>
                    Перейти к оплате
                </button>
                <button className="btn btn-outline" onClick={clearCart} style={{ marginLeft: '1rem' }}>
                    Очистить корзину
                </button>
            </div>
        </div>
    )
}

export default CartPage