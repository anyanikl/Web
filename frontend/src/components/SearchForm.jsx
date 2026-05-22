import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'

const SearchResults = () => {
  const navigate = useNavigate()
  
  const flights = [
    { id: 1, airline: 'SU 1234', route: 'Москва → Сочи', depart: '10:00', arrive: '12:00', price: 5000 },
    { id: 2, airline: 'S7 5678', route: 'Москва → Сочи', depart: '15:00', arrive: '17:00', price: 6500 },
  ]

  const handleSelect = (flightId) => {
    navigate(`/booking/${flightId}`)
  }
}

export default SearchResults