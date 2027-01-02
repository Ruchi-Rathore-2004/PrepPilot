import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
})

const getRequestError = (err, fallback) => {
    const status = err.response?.status
    const responseMessage = err.response?.data?.message
    const message = typeof responseMessage === "string" && responseMessage.trim()
        ? responseMessage
        : status
            ? `Request failed with status ${status}. Please try again.`
            : err.message || fallback
    return status ? `${message} (HTTP ${status})` : message
}

export async function register({ username, email, password }) {
    try {
        const response = await api.post('/api/auth/register', {
            username, email, password
        })
        return response.data
    } catch (err) {
        return {
            error: getRequestError(err, "Registration failed. Please check the backend connection.")
        }
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/api/auth/login", {
            email, password
        })
        return response.data
    } catch (err) {
        return {
            error: getRequestError(err, "Login failed. Please check the backend connection.")
        }
    }
}

export async function logout() {
    try {
        const response = await api.get("/api/auth/logout")
        return response.data
    } catch (err) {
        console.error("Logout error:", err)
        return null
    }
}

export async function getMe() {
    try {
        const response = await api.get("/api/auth/get-me", {
            timeout: 10000
        })
        return response.data
    } catch (err) {
        if (err.response?.status !== 401) {
            console.error("Unable to restore session", err.response?.status || err.message)
        }
        return null
    }
}
