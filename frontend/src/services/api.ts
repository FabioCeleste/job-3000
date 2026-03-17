import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'

// Base URL da API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Axios instance principal
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - adicionar token se existir
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - centralizar tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Handle 401 - unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

api.interceptors.request.use(config => {
  if (config.params && typeof config.params === 'object') {
    const cleaned: Record<string, unknown> = {}
    Object.entries(config.params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        cleaned[key] = value
      }
    })
    config.params = cleaned
  }
  return config
})


// Factory para criar nova instance (útil para testes)
export const createApiInstance = (customBase?: string): AxiosInstance => {
  const instance = axios.create({
    baseURL: customBase || API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Copiar interceptors da instance principal
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token')
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      return Promise.reject(error)
    },
  )

  return instance
}

export default api
