import { useQuery } from '@tanstack/react-query'
import { fetchRealtime } from '../api'

export default function RealtimeTicker() {
  const { data = [] } = useQuery({
    queryKey: ['realtime'], queryFn: fetchRealtime, refetchInterval: 15000
  })

  return (
    <div className="bg-black text-white text-xs flex gap-6 overflow-x-auto px-4 py-2">
      {data.map(coin => (
        <span key={coin.ticker} className="whitespace-nowrap">
          <strong>{coin.ticker}</strong>{' '}
          <span>${coin.price_usd?.toLocaleString()}</span>{' '}
          <span className={coin.pct_change_24h >= 0 ? 'text-green-400' : 'text-red-400'}>
            {coin.pct_change_24h >= 0 ? '▲' : '▼'} {Math.abs(coin.pct_change_24h).toFixed(2)}%
          </span>
        </span>
      ))}
    </div>
  )
}