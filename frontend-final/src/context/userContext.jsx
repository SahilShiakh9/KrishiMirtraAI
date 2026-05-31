import { createContext, useContext, useEffect, useState } from "react";

export const UserContext = createContext(null)

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('krishimitra_user')
        return savedUser ? JSON.parse(savedUser) : null
    })
    const [token, setToken] = useState(() => localStorage.getItem('krishimitra_token') || null)
    
    useEffect(() => {
        const savedUser = localStorage.getItem('krishimitra_user')
        if (savedUser) setUser(JSON.parse(savedUser))
    }, [])
    
    useEffect(() => {
        if (user) {
            localStorage.setItem('krishimitra_user', JSON.stringify(user))
        } else {
            localStorage.removeItem('krishimitra_user')
        }
    }, [user])

    useEffect(() => {
        if (token) {
            localStorage.setItem('krishimitra_token', token)
        } else {
            localStorage.removeItem('krishimitra_token')
        }
    }, [token])

    return <UserContext.Provider value={{ user, setUser, token, setToken }}>
        {children}
    </UserContext.Provider>
}

export const getData = () => useContext(UserContext)