import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { api } from '../api'

const VerifyCodePage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { userId } = location.state || {}
    
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const result = await api.verifyCode(userId, code)
        
        if (result.token) {
            localStorage.setItem('token', result.token)
            localStorage.setItem('userId', result.user_id)
            navigate('/profile')
        } else {
            setError(result.error || 'Неверный код')
        }
        setLoading(false)
    }

    const handleResend = async () => {
        setLoading(true)
        const result = await api.resendCode(userId)
        if (result.message) {
            alert('Новый код отправлен на email')
        } else {
            setError(result.error || 'Ошибка при отправке')
        }
        setLoading(false)
    }

    if (!userId) {
        navigate('/register')
        return null
    }

    return (
        <div className="container" style={{ minHeight: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
                maxWidth: '450px',
                width: '100%',
                background: 'white',
                borderRadius: '32px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                padding: '2rem',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
                <h2 style={{ marginBottom: '0.5rem' }}>Подтверждение email</h2>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                    Мы отправили код подтверждения на вашу почту.<br />
                    Введите его ниже.
                </p>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <input
                            type="text"
                            placeholder="Введите 6-значный код"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            maxLength="6"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                fontSize: '1.25rem',
                                textAlign: 'center',
                                letterSpacing: '4px',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                outline: 'none'
                            }}
                            required
                        />
                    </div>

                    {error && (
                        <p style={{ color: '#e74c3c', marginBottom: '1rem' }}>
                            {error}
                        </p>
                    )}

                    <button 
                        type="submit" 
                        className="btn btn-primary"
                        style={{ width: '100%', marginBottom: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Проверка...' : 'Подтвердить'}
                    </button>
                </form>

                <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    Не пришло письмо?{' '}
                    <button 
                        onClick={handleResend}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#4a90e2',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}
                        disabled={loading}
                    >
                        Отправить снова
                    </button>
                </p>
            </div>
        </div>
    )
}

export default VerifyCodePage