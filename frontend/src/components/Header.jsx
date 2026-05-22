import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

const Header = () => {
    const navigate = useNavigate()
    const isAuthenticated = api.isAuthenticated()
    const isSupport = localStorage.getItem('isSupport') === 'true'

    const handleLogout = () => {
        api.logout()
        localStorage.removeItem('isSupport')
        navigate('/')
        window.location.reload()
    }

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="logo">✈️ SkyWay</Link>
                <div className="nav-links">
                    {/* Только одна кнопка Поддержка — для обычных пользователей */}
                    {isAuthenticated && !isSupport && (
                        <Link to="/support">Поддержка</Link>
                    )}
                    
                    {/* Для поддержки — отдельные кнопки */}
                    {isAuthenticated && isSupport && (
                        <>
                            <Link to="/support-admin">Чаты</Link>
                            <Link to="/support-stats">Статистика</Link>
                        </>
                    )}
                    
                    {/* Кнопка Туры — только для обычных пользователей */}
                    {!isSupport && <Link to="/">Туры</Link>}
                    
                    {isAuthenticated ? (
                        <>
                            {!isSupport ? (
                                <>
                                    <Link to="/profile">Личный кабинет</Link>
                                    <Link to="/buy-ticket">Купить билет</Link>
                                </>
                            ) : null}
                            <button onClick={handleLogout} className="btn-link" style={{
                                background: 'none',
                                border: 'none',
                                color: '#e74c3c',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                fontFamily: 'inherit'
                            }}>
                                Выход
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Вход</Link>
                            <Link to="/register">Регистрация</Link>
                        </>
                    )}
                </div>
                <div className="phone">+7 900 000 00 00</div>
            </div>
        </header>
    )
}

export default Header