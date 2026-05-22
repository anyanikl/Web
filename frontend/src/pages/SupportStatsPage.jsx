import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const SupportStatsPage = () => {
    const navigate = useNavigate()
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const token = localStorage.getItem('token')
    const isSupport = localStorage.getItem('isSupport') === 'true'

    useEffect(() => {
        if (!isSupport || !token) {
            navigate('/login')
            return
        }

        fetch('http://localhost:8000/api/support-chats/stats/', {
            headers: { 'Authorization': `Token ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            setStats(data)
            setLoading(false)
        })
        .catch(err => {
            console.error('Ошибка загрузки статистики:', err)
            setLoading(false)
        })
    }, [token, isSupport, navigate])

    if (loading) return <div className="container">Загрузка...</div>

    return (
        <div className="container" style={{ padding: '2rem', minHeight: 'calc(100vh - 200px)' }}>
            <div style={{ marginBottom: '2rem' }}>
                <button onClick={() => navigate('/support-admin')} className="btn btn-outline" style={{ marginRight: '1rem' }}>
                    ← Назад к чатам
                </button>
            </div>

            <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>📊 Статистика поддержки</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                {/* Общая статистика */}
                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#4a90e2' }}>{stats?.total_chats || 0}</div>
                    <div style={{ color: '#64748b' }}>Всего обращений</div>
                </div>

                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2e7d32' }}>{stats?.active_chats || 0}</div>
                    <div style={{ color: '#64748b' }}>Активных чатов</div>
                </div>

                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#94a3b8' }}>{stats?.closed_chats || 0}</div>
                    <div style={{ color: '#64748b' }}>Закрытых обращений</div>
                </div>

                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats?.today_messages || 0}</div>
                    <div style={{ color: '#64748b' }}>Сообщений сегодня</div>
                </div>
            </div>

            <h3 style={{ marginBottom: '1rem' }}>👩‍💼 Моя статистика</h3>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                <div style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    padding: '1rem',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#4a90e2' }}>{stats?.my_chats || 0}</div>
                    <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Всего обработано</div>
                </div>

                <div style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    padding: '1rem',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#2e7d32' }}>{stats?.my_active_chats || 0}</div>
                    <div style={{ color: '#64748b', fontSize: '0.875rem' }}>В работе</div>
                </div>

                <div style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    padding: '1rem',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#94a3b8' }}>{stats?.my_closed_chats || 0}</div>
                    <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Успешно закрыто</div>
                </div>

                <div style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    padding: '1rem',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#8b5cf6' }}>{stats?.avg_response_time || 0} мин</div>
                    <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Среднее время ответа</div>
                </div>
            </div>

            <div style={{
                background: 'white',
                borderRadius: '20px',
                padding: '1.5rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    🎯 Коэффициент закрытия: {stats?.closed_chats && stats?.total_chats ? Math.round((stats.closed_chats / stats.total_chats) * 100) : 0}%
                </div>
            </div>
        </div>
    )
}

export default SupportStatsPage