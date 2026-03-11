import { createContext, useEffect, useState } from "react";

export const authContext = createContext()

export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState(null)
    const [type, setType] = useState(null)
    const [loading, setLoading] = useState(true) // Add loading state

    useEffect(() => {
        // Get data from localStorage only once when component mounts
        const token = localStorage.getItem("token")
        const userType = localStorage.getItem("type")
        
        if (token) {
            setAuth(JSON.parse(token))
        }
        if (userType) {
            setType(JSON.parse(userType))
        }
        setLoading(false) // Set loading to false after checking
    }, []) // Empty dependency array - runs only once

    return (
        <authContext.Provider value={{ auth, setAuth, type, setType, loading }}>
            {children}
        </authContext.Provider>
    )
}