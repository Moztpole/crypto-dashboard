import { useQuery } from '@tanstack/react-query'
import { fetchOHLCV } from '../api'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function PriceChart({ coinId }) {
  const { data: ohlcv = [] } = useQuery({
    queryKey: ['ohlcv', coinId], queryFn: () => fetchOHLCV(coinId, 24), refetchInterval: 60000
  })

  const chartData = [...ohlcv].reverse().map(d => ({
    time: new Date(d.hour_bucket).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    close: d.close,
    high: d.high,
    low: d.low,
  }))

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="font-bold text-lg mb-4">{coinId} — 24h Price</h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData}>
          <XAxis dataKey="time" tick={{ fontSize: 11 }} />
          <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="close" stroke="#3b82f6" dot={false} name="Close" strokeWidth={2} />
          <Line type="monotone" dataKey="high" stroke="#10b981" dot={false} name="High" strokeDasharray="4 2" />
          <Line type="monotone" dataKey="low" stroke="#ef4444" dot={false} name="Low" strokeDasharray="4 2" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}