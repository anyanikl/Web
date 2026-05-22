import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api'

const LoginPage = () => {
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        // Базовая проверка username (для подсказки)
        if (username.length < 3) {
            setError('Имя пользователя должно содержать минимум 3 символа')
            setLoading(false)
            return
        }

        const result = await api.login(username, password)
        
        if (result.token) {
            localStorage.setItem('token', result.token)
            localStorage.setItem('userId', result.user_id)
            localStorage.setItem('username', result.username)
            
            if (username === 'support') {
                localStorage.setItem('isSupport', 'true')
                navigate('/support-admin')
            } else {
                localStorage.removeItem('isSupport')
                navigate('/profile')
            }
        } else {
            setError(result.error || 'Неверный логин или пароль')
        }
        setLoading(false)
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Вход</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Имя пользователя</label>
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <small style={{ color: '#64748b', fontSize: '0.7rem', display: 'block', marginTop: '0.25rem' }}>
                            Только латинские буквы, цифры и символ "_"
                        </small>
                    </div>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label>Пароль</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <p style={{ color: '#e74c3c', marginBottom: '1rem' }}>{error}</p>}
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Вход...' : 'Войти'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
                </p>
            </div>
        </div>
    )
}

export default LoginPage