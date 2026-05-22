import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/SupportAdminPage.css'

const SupportAdminPage = () => {
    const navigate = useNavigate()
    const [chats, setChats] = useState([])
    const [activeChat, setActiveChat] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all')
    const messagesEndRef = useRef(null)
    const token = localStorage.getItem('token')

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [])

    const loadChats = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/support-chats/', {
                headers: { 'Authorization': `Token ${token}` }
            })
            const data = await response.json()
            const uniqueChats = data.filter((chat, index, self) => 
                index === self.findIndex(c => c.id === chat.id)
            )
            setChats(uniqueChats)
            setLoading(false)
        } catch (error) {
            console.error('Ошибка загрузки чатов:', error)
            setLoading(false)
        }
    }, [token])

    const loadMessages = useCallback(async (chatId) => {
        try {
            const response = await fetch(`http://localhost:8000/api/support-messages/?chat=${chatId}`, {
                headers: { 'Authorization': `Token ${token}` }
            })
            const data = await response.json()
            setMessages(data)
            for (const msg of data) {
                if (!msg.is_read && msg.sender_name !== 'support') {
                    await fetch(`http://localhost:8000/api/support-messages/${msg.id}/mark_read/`, {
                        method: 'POST',
                        headers: { 'Authorization': `Token ${token}` }
                    })
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки сообщений:', error)
        }
    }, [token])

    useEffect(() => {
        if (!token) {
            navigate('/login')
            return
        }
        loadChats()
    }, [token, navigate, loadChats])

    useEffect(() => {
        if (activeChat) {
            loadMessages(activeChat.id)
            const interval = setInterval(() => {
                loadMessages(activeChat.id)
            }, 3000)
            return () => clearInterval(interval)
        }
    }, [activeChat, loadMessages])

    useEffect(() => {
        scrollToBottom()
    }, [messages, scrollToBottom])

    const assignChat = async (chatId) => {
        try {
            const response = await fetch(`http://localhost:8000/api/support-chats/${chatId}/assign/`, {
                method: 'POST',
                headers: { 'Authorization': `Token ${token}` }
            })
            const result = await response.json()
            if (result.status === 'assigned') {
                await loadChats()
                if (activeChat?.id === chatId) {
                    setActiveChat(prev => ({ ...prev, support_user: result.support_user, support_name: result.support_name }))
                }
            }
        } catch (error) {
            console.error('Ошибка назначения чата:', error)
        }
    }

    const closeChat = async (chatId) => {
        try {
            const response = await fetch(`http://localhost:8000/api/support-chats/${chatId}/close/`, {
                method: 'POST',
                headers: { 'Authorization': `Token ${token}` }
            })
            const result = await response.json()
            if (result.status === 'closed') {
                await loadChats()
                if (activeChat?.id === chatId) {
                    setActiveChat(null)
                }
            }
        } catch (error) {
            console.error('Ошибка закрытия чата:', error)
        }
    }

    const sendMessage = async () => {
        if (!newMessage.trim() || !activeChat) return

        try {
            const response = await fetch('http://localhost:8000/api/support-messages/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({
                    chat: activeChat.id,
                    message: newMessage
                })
            })
            const message = await response.json()
            setMessages(prev => [...prev, message])
            setNewMessage('')
            scrollToBottom()
            loadChats()
        } catch (error) {
            console.error('Ошибка отправки сообщения:', error)
        }
    }

    const filteredChats = chats.filter(chat => {
        if (filter === 'active') return chat.is_active === true
        if (filter === 'closed') return chat.is_active === false
        return true
    })

    const totalChats = chats.length
    const activeChats = chats.filter(c => c.is_active === true).length
    const closedChats = chats.filter(c => c.is_active === false).length

    if (loading) return <div className="support-admin__loading">Загрузка...</div>

    return (
        <div className="support-admin">
            <div className="support-admin__header">
                <h2 className="support-admin__title">👩‍💼 Панель поддержки</h2>
                <button onClick={() => navigate('/')} className="btn btn-outline">На главную</button>
            </div>

            <div className="support-admin__chat-container">
                {/* Левая панель */}
                <div className="support-admin__chats-panel">
                    <div className="support-admin__chats-header">
                        <h3>Обращения</h3>
                        <div className="support-admin__filters">
                            <button 
                                onClick={() => setFilter('all')}
                                className={`support-admin__filter-btn ${filter === 'all' ? 'support-admin__filter-btn--active' : 'support-admin__filter-btn--inactive'}`}
                            >
                                Все
                            </button>
                            <button 
                                onClick={() => setFilter('active')}
                                className={`support-admin__filter-btn ${filter === 'active' ? 'support-admin__filter-btn--active' : 'support-admin__filter-btn--inactive'}`}
                            >
                                Активные
                            </button>
                            <button 
                                onClick={() => setFilter('closed')}
                                className={`support-admin__filter-btn ${filter === 'closed' ? 'support-admin__filter-btn--active' : 'support-admin__filter-btn--inactive'}`}
                            >
                                Закрытые
                            </button>
                        </div>
                    </div>
                    <div className="support-admin__chats-list">
                        {filteredChats.length === 0 ? (
                            <div className="support-admin__empty-chat">
                                Нет обращений
                            </div>
                        ) : (
                            filteredChats.map(chat => (
                                <div
                                    key={chat.id}
                                    className={`support-admin__chat-item ${activeChat?.id === chat.id ? 'support-admin__chat-item--active' : ''}`}
                                    onClick={() => setActiveChat(chat)}
                                >
                                    <div className="support-admin__chat-header">
                                        <span>Пользователь: {chat.user_name}</span>
                                        {!chat.is_active && <span className="support-admin__chat-closed">✓ Закрыт</span>}
                                    </div>
                                    <div className="support-admin__chat-date">
                                        {new Date(chat.created_at).toLocaleDateString()}
                                    </div>
                                    <div className="support-admin__chat-preview">
                                        {chat.last_message?.substring(0, 50)}...
                                    </div>
                                    <div>
                                        {chat.support_user ? (
                                            <span className="support-admin__chat-badge support-admin__chat-badge--work">
                                                В работе: {chat.support_name || 'оператор'}
                                            </span>
                                        ) : (
                                            <span className="support-admin__chat-badge support-admin__chat-badge--waiting">
                                                Ожидает оператора
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Правая панель */}
                <div className="support-admin__chat-area">
                    {activeChat ? (
                        <>
                            <div className="support-admin__chat-area-header">
                                <div className="support-admin__chat-area-title">
                                    <h3>Чат с {activeChat.user_name}</h3>
                                    <div className="support-admin__chat-area-subtitle">
                                        Создан: {new Date(activeChat.created_at).toLocaleString()}
                                    </div>
                                </div>
                                <div className="support-admin__chat-actions">
                                    {!activeChat.support_user && activeChat.is_active && (
                                        <button onClick={() => assignChat(activeChat.id)} className="support-admin__assign-btn">
                                            Взять в работу
                                        </button>
                                    )}
                                    {activeChat.is_active && (
                                        <button onClick={() => closeChat(activeChat.id)} className="support-admin__close-btn">
                                            Закрыть чат
                                        </button>
                                    )}
                                    {!activeChat.is_active && (
                                        <span className="support-admin__closed-badge">Чат закрыт</span>
                                    )}
                                </div>
                            </div>

                            <div className="support-admin__messages-area">
                                {messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`support-admin__message ${msg.sender_name === 'support' ? 'support-admin__message--sent' : 'support-admin__message--received'}`}
                                    >
                                        <div className={`support-admin__message-bubble ${msg.sender_name === 'support' ? 'support-admin__message-bubble--sent' : 'support-admin__message-bubble--received'}`}>
                                            <div className="support-admin__message-sender">
                                                {msg.sender_name === 'support' ? 'Вы (Поддержка)' : msg.sender_name}
                                            </div>
                                            <div className="support-admin__message-text">{msg.message}</div>
                                            <div className="support-admin__message-time">
                                                {new Date(msg.created_at).toLocaleTimeString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {activeChat.is_active && (
                                <div className="support-admin__input-area">
                                    <input
                                        type="text"
                                        className="support-admin__input"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                                        placeholder="Введите ответ..."
                                    />
                                    <button onClick={sendMessage} className="support-admin__send-btn">
                                        Отправить
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="support-admin__empty-chat">
                            <div className="support-admin__empty-icon">💬</div>
                            <p>Выберите чат для ответа</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Статистика */}
            <div className="support-admin__stats">
                <div className="support-admin__stat">
                    <div className="support-admin__stat-value support-admin__stat-value--blue">{totalChats}</div>
                    <div className="support-admin__stat-label">Всего обращений</div>
                </div>
                <div className="support-admin__stat">
                    <div className="support-admin__stat-value support-admin__stat-value--green">{activeChats}</div>
                    <div className="support-admin__stat-label">Активных</div>
                </div>
                <div className="support-admin__stat">
                    <div className="support-admin__stat-value support-admin__stat-value--gray">{closedChats}</div>
                    <div className="support-admin__stat-label">Закрытых</div>
                </div>
            </div>
        </div>
    )
}

export default SupportAdminPage