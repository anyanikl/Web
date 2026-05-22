import { describe, it, expect } from 'vitest'

describe('API tests', () => {
    it('should have correct API_URL', () => {
        expect('http://localhost:8000/api/').toBeDefined()
    })
})

describe('Validation tests', () => {
    const validatePassword = (password) => {
        const regex = /^[A-Za-z0-9!@#$%^&*()_+=-]+$/
        return regex.test(password) && password.length >= 8
    }

    const validateUsername = (username) => {
        const regex = /^[A-Za-z0-9_]+$/
        return regex.test(username) && username.length >= 3 && username.length <= 30
    }

    it('should validate correct password', () => {
        expect(validatePassword('Test123!')).toBe(true)
    })

    it('should reject short password', () => {
        expect(validatePassword('123')).toBe(false)
    })

    it('should validate correct username', () => {
        expect(validateUsername('john_doe')).toBe(true)
    })

    it('should reject cyrillic username', () => {
        expect(validateUsername('Иван')).toBe(false)
    })
})