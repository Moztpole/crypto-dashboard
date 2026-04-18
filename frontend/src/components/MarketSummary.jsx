import { useQuery } from '@tanstack/react-query'
import { fetchSummary } from '../api'

export default function MarketSummary() {
  const { data, isLoading } = useQuery({ queryKey: ['summary'], queryFn: fetchSummary, refetchInterval: 60000 })
  if (isLoading || !data) return <div className="animate-pulse h-16 bg-gray-700 rounded-xl" />

  const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
    notation: 'compact', maximumFractionDigits: 2 }).format(n)

  return (
    <div className="grid grid-cols-4 gap-4 p-4 bg-gray-800 text-white rounded-xl mb-6">
      <div><p className="text-xs text-gray-400">Total Market Cap</p>
           <p className="text-lg font-bold">{fmt(data.total_market_cap)}</p></div>
      <div><p className="text-xs text-gray-400">24h Volume</p>
           <p className="text-lg font-bold">{fmt(data.total_24h_volume)}</p></div>
      <div><p className="text-xs text-gray-400">Avg 24h Change</p>
           <p className={`text-lg font-bold ${data.avg_24h_change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
             {data.avg_24h_change?.toFixed(2)}%</p></div>
      <div><p className="text-xs text-gray-400">Coins Tracked</p>
           <p className="text-lg font-bold">{data.coins_tracked}</p></div>
    </div>
  )
}