import { createContext, useState, useContext, useEffect } from 'react'

const CartContext = createContext(null)

export const useCart = () => {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
}

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([])

    useEffect(() => {
        const savedCart = localStorage.getItem('cart')
        if (savedCart) {
            try {
                setCartItems(JSON.parse(savedCart))
            } catch (error) {
                console.error('Ошибка загрузки корзины:', error)
            }
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems))
    }, [cartItems])

    const addToCart = (tour) => {
        setCartItems(prevItems => {
            const existing = prevItems.find(item => item.id === tour.id)
            if (existing) {
                return prevItems.map(item =>
                    item.id === tour.id ? { ...item, quantity: item.quantity + 1 } : item
                )
            }
            return [...prevItems, { ...tour, quantity: 1 }]
        })
    }

    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(item => item.id !== id))
    }

    const updateQuantity = (id, quantity) => {
        if (quantity <= 0) {
            removeFromCart(id)
            return
        }
        setCartItems(prev => prev.map(item =>
            item.id === id ? { ...item, quantity } : item
        ))
    }

    const clearCart = () => {
        setCartItems([])
    }

    const getTotalPrice = () => {
        return cartItems.reduce((total, item) => total + (Number(item.price) * item.quantity), 0)
    }

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getTotalPrice,
            cartCount
        }}>
            {children}
        </CartContext.Provider>
    )
}