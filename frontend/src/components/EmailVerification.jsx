import React, { useState } from 'react'
import { api } from '../api'

const EmailVerification = ({ userId, onVerified }) => {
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
            onVerified()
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
            setError(result.error)
        }
        setLoading(false)
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Подтверждение email</h2>
                <p>Введите код из письма, отправленного на ваш email</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Код подтверждения</label>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="000000"
                            maxLength="6"
                            required
                        />
                    </div>
                    {error && <p style={{ color: 'red', fontSize: '0.875rem' }}>{error}</p>}
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Проверка...' : 'Подтвердить'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Не пришло письмо?
                    <button onClick={handleResend} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>
                        Отправить снова
                    </button>
                </p>
            </div>
        </div>
    )
}

export default EmailVerification