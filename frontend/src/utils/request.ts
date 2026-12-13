import axios from 'axios'
import router from '../router'
import { pushToast } from './toastBus'

const request = axios.create({
  baseURL: '/api',
  timeout: 600000,
})

request.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('loginUser')
    if (raw) {
      const loginUser = JSON.parse(raw) as { token?: string } | null
      if (loginUser?.token) {
        config.headers.token = loginUser.token
      }
    }
  } catch {
    localStorage.removeItem('loginUser')
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error?.response?.status === 401) {
      pushToast('登录失效，请重新登录', 'error')
      router.push('/login')
    }
    return Promise.reject(error)
  },
)

export default request
