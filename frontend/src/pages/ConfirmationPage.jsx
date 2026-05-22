import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const ConfirmationPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <div>
      <Header />
      <div className="container">
        <div className="profile-section" style={{ textAlign: 'center' }}>
          <h1>✅ Бронирование подтверждено!</h1>
          <p>Номер заказа: #{id}</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Вернуться на главную
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationPage