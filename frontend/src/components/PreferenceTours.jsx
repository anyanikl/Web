import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

const categories = [
    { id: 'active', icon: '🏔️', title: 'Активный отдых', description: 'Трекинг, велосипеды, сноубординг', color: '#e8f4f8' },
    { id: 'romantic', icon: '❤️', title: 'Романтика', description: 'Уютные отели, закаты, ужины при свечах', color: '#ffe8f0' },
    { id: 'beach', icon: '🏖️', title: 'Пляжный отдых', description: 'Море, песок, коктейли, SPA', color: '#fff0e8' },
    { id: 'city', icon: '🏙️', title: 'Городской туризм', description: 'Музеи, рестораны, экскурсии', color: '#e8f0ff' },
    { id: 'wellness', icon: '🧘', title: 'Велнес и здоровье', description: 'Йога, медитация, минеральные источники', color: '#e8ffe8' },
    { id: 'culture', icon: '🎭', title: 'Культура и искусство', description: 'Театры, фестивали, выставки', color: '#f5e8ff' }
]

const PreferenceTours = () => {
    const navigate = useNavigate()
    const [toursByCategory, setToursByCategory] = useState({})

    useEffect(() => {
        // Загружаем все туры и группируем по категориям
        api.getTours().then(tours => {
            const grouped = {}
            tours.forEach(tour => {
                if (!grouped[tour.category]) {
                    grouped[tour.category] = []
                }
                grouped[tour.category].push(tour)
            })
            setToursByCategory(grouped)
        })
    }, [])

    const handleCategoryClick = (categoryId) => {
        navigate(`/tours/category/${categoryId}`)
    }

    return (
        <div className="preferences-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
            marginTop: '1rem'
        }}>
            {categories.map(cat => (
                <div
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.id)}
                    style={{
                        background: cat.color,
                        borderRadius: '20px',
                        padding: '1.5rem',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        textAlign: 'center'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)'
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow = 'none'
                    }}
                >
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                        {cat.icon}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                        {cat.title}
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.5' }}>
                        {cat.description}
                    </p>
                    {toursByCategory[cat.id] && (
                        <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#4a90e2' }}>
                            {toursByCategory[cat.id].length} туров
                        </div>
                    )}
                    <button style={{
                        marginTop: '1rem',
                        background: 'transparent',
                        border: '1px solid #4a90e2',
                        borderRadius: '20px',
                        padding: '0.5rem 1rem',
                        color: '#4a90e2',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                    }}>
                        Выбрать →
                    </button>
                </div>
            ))}
        </div>
    )
}

export default PreferenceTours