import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/SupportPage.css'

const SupportPage = () => {
    const navigate = useNavigate()
    const [chats, setChats] = useState([])
    const [activeChat, setActiveChat] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef(null)
    const token = localStorage.getItem('token')
    const isSupport = localStorage.getItem('isSupport') === 'true'

    useEffect(() => {
        if (isSupport) {
            navigate('/support-admin')
            return
        }
        if (!token) {
            navigate('/login')
            return
        }
    }, [isSupport, token, navigate])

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
            
            const savedChatId = localStorage.getItem('activeChatId')
            if (savedChatId && !activeChat) {
                const savedChat = uniqueChats.find(c => c.id === parseInt(savedChatId))
                if (savedChat) {
                    setActiveChat(savedChat)
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки чатов:', error)
            setLoading(false)
        }
    }, [token, activeChat])

    const loadMessages = useCallback(async (chatId) => {
        try {
            const response = await fetch(`http://localhost:8000/api/support-messages/?chat=${chatId}`, {
                headers: { 'Authorization': `Token ${token}` }
            })
            const data = await response.json()
            setMessages(data)
        } catch (error) {
            console.error('Ошибка загрузки сообщений:', error)
        }
    }, [token])

    useEffect(() => {
        loadChats()
    }, [loadChats])

    useEffect(() => {
        if (activeChat) {
            loadMessages(activeChat.id)
            localStorage.setItem('activeChatId', activeChat.id)
            const interval = setInterval(() => {
                loadMessages(activeChat.id)
            }, 3000)
            return () => clearInterval(interval)
        }
    }, [activeChat, loadMessages])

    useEffect(() => {
        scrollToBottom()
    }, [messages, scrollToBottom])

    const createNewChat = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/support-chats/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({})
            })
            const newChat = await response.json()
            setChats(prev => [newChat, ...prev])
            setActiveChat(newChat)
            localStorage.setItem('activeChatId', newChat.id)

            await fetch('http://localhost:8000/api/support-messages/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({
                    chat: newChat.id,
                    message: 'Здравствуйте! Оператор скоро подключится к диалогу. Опишите ваш вопрос.'
                })
            })
            loadMessages(newChat.id)
        } catch (error) {
            console.error('Ошибка создания чата:', error)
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

    if (loading) return <div className="support-page__loading">Загрузка...</div>

    return (
        <div className="support-page">
            <div className="support-page__header">
                <h2 className="support-page__title">💬 Поддержка</h2>
                <button onClick={createNewChat} className="support-page__btn-primary">
                    + Новое обращение
                </button>
            </div>

            <div className="support-page__chat-container">
                {/* Левая панель - список чатов */}
                <div className="support-page__chats-panel">
                    <div className="support-page__chats-header">
                        <h3>Мои обращения</h3>
                    </div>
                    <div className="support-page__chats-list">
                        {chats.length === 0 ? (
                            <div className="support-page__empty-chat">
                                <p>Нет активных чатов</p>
                                <button onClick={createNewChat} className="support-page__btn-primary">
                                    Написать в поддержку
                                </button>
                            </div>
                        ) : (
                            chats.map(chat => (
                                <div
                                    key={chat.id}
                                    className={`support-page__chat-item ${activeChat?.id === chat.id ? 'support-page__chat-item--active' : ''}`}
                                    onClick={() => setActiveChat(chat)}
                                >
                                    <div className="support-page__chat-item-header">
                                        <span>Чат #{chat.id}</span>
                                        {!chat.is_active && <span className="support-page__chat-status">Закрыт</span>}
                                    </div>
                                    <div className="support-page__chat-date">
                                        {new Date(chat.created_at).toLocaleDateString()}
                                    </div>
                                    <div className="support-page__chat-last-message">
                                        {chat.last_message?.substring(0, 50) || 'Нет сообщений'}...
                                    </div>
                                    <div>
                                        {chat.support_name ? (
                                            <span className="support-page__chat-badge support-page__chat-badge--operator">
                                                Оператор: {chat.support_name}
                                            </span>
                                        ) : (
                                            <span className="support-page__chat-badge support-page__chat-badge--waiting">
                                                Ожидает оператора
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Правая панель - область чата */}
                <div className="support-page__chat-area">
                    {activeChat ? (
                        <>
                            <div className="support-page__chat-header">
                                <h3>Чат #{activeChat.id}</h3>
                                <div className="support-page__chat-subheader">
                                    {activeChat.support_name ? `Оператор: ${activeChat.support_name}` : 'Ожидание ответа оператора...'}
                                </div>
                            </div>

                            <div className="support-page__messages-area">
                                {messages.length === 0 ? (
                                    <div className="support-page__empty-messages">
                                        Нет сообщений. Напишите что-нибудь...
                                    </div>
                                ) : (
                                    messages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={`support-page__message ${msg.sender_name === 'support' ? 'support-page__message--received' : 'support-page__message--sent'}`}
                                        >
                                            <div className={`support-page__message-bubble ${msg.sender_name === 'support' ? 'support-page__message-bubble--received' : 'support-page__message-bubble--sent'}`}>
                                                <div className="support-page__message-sender">
                                                    {msg.sender_name === 'support' ? 'Поддержка' : 'Вы'}
                                                </div>
                                                <div className="support-page__message-text">{msg.message}</div>
                                                <div className="support-page__message-time">
                                                    {new Date(msg.created_at).toLocaleTimeString()}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {activeChat.is_active && (
                                <div className="support-page__input-area">
                                    <input
                                        type="text"
                                        className="support-page__input"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                                        placeholder="Введите сообщение..."
                                    />
                                    <button onClick={sendMessage} className="support-page__send-btn">
                                        Отправить
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="support-page__empty-chat">
                            <div className="support-page__empty-icon">💬</div>
                            <p>Выберите чат или создайте новое обращение</p>
                            <button onClick={createNewChat} className="support-page__btn-primary">
                                Написать в поддержку
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SupportPage