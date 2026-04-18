import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const fetchLatest    = () => axios.get(`${BASE}/api/latest`).then(r => r.data)
export const fetchSummary   = () => axios.get(`${BASE}/api/summary`).then(r => r.data)
export const fetchRealtime  = () => axios.get(`${BASE}/api/realtime`).then(r => r.data)
export const fetchOHLCV     = (coinId, hours = 24) =>
  axios.get(`${BASE}/api/ohlcv/${coinId}?hours=${hours}`).then(r => r.data)
export const fetchMovingAvg = (coinId) =>
  axios.get(`${BASE}/api/moving-average/${coinId}`).then(r => r.data)