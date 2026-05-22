import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api'

const RegisterPage = () => {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        full_name: ''
    })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    // Валидация имени пользователя
    const validateUsername = (username) => {
        // Разрешены: латиница (a-z, A-Z), цифры (0-9), нижнее подчёркивание (_)
        const regex = /^[A-Za-z0-9_]+$/
        
        if (!regex.test(username)) {
            setError('Имя пользователя может содержать только латинские буквы, цифры и символ "_"')
            return false
        }
        if (username.length < 3) {
            setError('Имя пользователя должно содержать минимум 3 символа')
            return false
        }
        if (username.length > 30) {
            setError('Имя пользователя не должно превышать 30 символов')
            return false
        }
        return true
    }

    // Валидация email
    const validateEmail = (email) => {
        const regex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/
        if (!regex.test(email)) {
            setError('Введите корректный email (например: user@example.com)')
            return false
        }
        return true
    }

    const validatePassword = (password) => {
        const regex = /^[A-Za-z0-9!@#$%^&*()_+=-]+$/
        
        if (!regex.test(password)) {
            setError('Пароль может содержать только латинские буквы, цифры и символы: !@#$%^&*()_+=-')
            return false
        }
        if (password.length < 8) {
            setError('Пароль должен содержать минимум 8 символов')
            return false
        }
        if (password.length > 128) {
            setError('Пароль не должен превышать 128 символов')
            return false
        }
        return true
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        // Валидация всех полей
        if (!validateUsername(formData.username)) {
            setLoading(false)
            return
        }
        if (!validateEmail(formData.email)) {
            setLoading(false)
            return
        }
        if (!validatePassword(formData.password)) {
            setLoading(false)
            return
        }

        const result = await api.register(formData)
        
        if (result.user_id) {
            navigate('/verify-code', { state: { userId: result.user_id } })
        } else {
            setError(result.error || 'Ошибка регистрации')
        }
        setLoading(false)
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Регистрация</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Имя пользователя *</label>
                        <input 
                            type="text" 
                            value={formData.username}
                            onChange={(e) => setFormData({...formData, username: e.target.value})}
                            required
                        />
                        <small style={{ color: '#64748b', fontSize: '0.7rem', display: 'block', marginTop: '0.25rem' }}>
                            Латиница, цифры и "_"
                        </small>
                    </div>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Email *</label>
                        <input 
                            type="email" 
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            required
                        />
                        <small style={{ color: '#64748b', fontSize: '0.7rem', display: 'block', marginTop: '0.25rem' }}>
                            Пример: user@mail.ru
                        </small>
                    </div>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Пароль *</label>
                        <input 
                            type="password" 
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            required
                        />
                        <small style={{ color: '#64748b', fontSize: '0.7rem', display: 'block', marginTop: '0.25rem' }}>
                            Латинские буквы, цифры и символы: !@#$%^&*()_+=- (мин. 8 символов)
                        </small>
                    </div>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label>Полное имя</label>
                        <input 
                            type="text" 
                            value={formData.full_name}
                            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                            placeholder="Иванов Иван Иванович"
                        />
                    </div>
                    {error && <p style={{ color: '#e74c3c', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</p>}
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </p>
            </div>
        </div>
    )
}

export default RegisterPage