const API_URL = 'http://localhost:8000/api/'

// Получение токена из localStorage
const getToken = () => localStorage.getItem('token')

// Заголовки для авторизованных запросов
const authHeaders = () => {
    const token = getToken()
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Token ${token}` : ''
    }
}

export const api = {
    //ТУРЫ
    async getTours() {
        const response = await fetch(`${API_URL}tours/`)
        return await response.json()
    },

    async getTour(id) {
        const response = await fetch(`${API_URL}tours/${id}/`)
        return await response.json()
    },

    //РЕЙСЫ
    async getFlights() {
        const response = await fetch(`${API_URL}flights/`)
        return await response.json()
    },

    async searchFlights(searchData) {
        const response = await fetch(`${API_URL}flights/search/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(searchData)
        })
        return await response.json()
    },

    //ПОЛЬЗОВАТЕЛИ (РЕГИСТРАЦИЯ И ВХОД)
    async register(userData) {
        const response = await fetch(`${API_URL}users/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        })
        const data = await response.json()
        
        if (data.token) {
            localStorage.setItem('token', data.token)
            localStorage.setItem('userId', data.user_id)
            localStorage.setItem('username', data.username || userData.username)
        }
        return data
    },

    async login(username, password) {
        const response = await fetch(`${API_URL}login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        })
        const data = await response.json()
        
        if (data.token) {
            localStorage.setItem('token', data.token)
            localStorage.setItem('userId', data.user_id)
            localStorage.setItem('username', data.username || username)
        }
        return data
    },

    logout() {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('username')
        window.location.href = '/'
    },

    async getCurrentUser() {
        const token = getToken()
        if (!token) return null
        
        const response = await fetch(`${API_URL}me/`, {
            headers: authHeaders()
        })
        if (response.status === 401) return null
        return await response.json()
    },

    //ПРОФИЛЬ
    async getProfile() {
        const token = getToken()
        if (!token) {
            throw new Error('Не авторизован')
        }
        
        const response = await fetch(`${API_URL}profiles/`, {
            headers: authHeaders()
        })
        
        if (response.status === 401) {
            this.logout()
            throw new Error('Сессия истекла')
        }
        
        const data = await response.json()
        return data && data.length > 0 ? data[0] : null
    },

    async updateProfile(profileData) {
        const token = getToken()
        if (!token) {
            throw new Error('Не авторизован')
        }
        
        const profile = await this.getProfile()
        const profileId = profile?.id
        
        if (!profileId) {
            const response = await fetch(`${API_URL}profiles/`, {
                method: 'POST',
                headers: authHeaders(),
                body: JSON.stringify(profileData)
            })
            return await response.json()
        }
        
        const response = await fetch(`${API_URL}profiles/${profileId}/`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(profileData)
        })
        return await response.json()
    },

    //БРОНИРОВАНИЯ
    async createBooking(bookingData) {
        const token = getToken()
        if (!token) {
            throw new Error('Не авторизован')
        }
        
        const response = await fetch(`${API_URL}bookings/`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(bookingData)
        })
        return await response.json()
    },

    async getBookings() {
        const token = getToken()
        if (!token) return []
        
        const response = await fetch(`${API_URL}bookings/`, {
            headers: authHeaders()
        })
        if (response.status === 401) return []
        return await response.json()
    },

    //ПОДТВЕРЖДЕНИЕ EMAIL
    async verifyCode(userId, code) {
        const response = await fetch(`${API_URL}users/verify_code/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, code })
        })
        const data = await response.json()
        
        if (data.token) {
            localStorage.setItem('token', data.token)
            localStorage.setItem('userId', data.user_id)
        }
        return data
    },

    async resendCode(userId) {
        const response = await fetch(`${API_URL}users/resend_code/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId })
        })
        return await response.json()
    },

    //ПРОВЕРКА АВТОРИЗАЦИИ
    isAuthenticated() {
        const token = getToken()
        return !!token && token !== 'undefined' && token !== 'null'
    }
}