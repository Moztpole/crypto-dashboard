import { useQuery } from '@tanstack/react-query'
import { fetchLatest } from '../api'

export default function CoinTable({ onSelectCoin }) {
  const { data = [], isLoading } = useQuery({
    queryKey: ['latest'], queryFn: fetchLatest, refetchInterval: 30000
  })

  if (isLoading) return <div className="animate-pulse h-64 bg-gray-200 rounded" />

  return (
    <div className="overflow-x-auto rounded-xl shadow">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
          <tr>
            <th className="px-4 py-3">Coin</th>
            <th className="px-4 py-3 text-right">Price (USD)</th>
            <th className="px-4 py-3 text-right">1h %</th>
            <th className="px-4 py-3 text-right">24h %</th>
            <th className="px-4 py-3 text-right">7d %</th>
            <th className="px-4 py-3 text-right">Market Cap</th>
            <th className="px-4 py-3 text-right">Volume 24h</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {data.map(coin => (
            <tr key={coin.coin_id} onClick={() => onSelectCoin(coin.coin_id)}
                className="hover:bg-blue-50 cursor-pointer transition-colors">
              <td className="px-4 py-3 flex items-center gap-2">
                <img src={coin.logo_url} alt={coin.ticker} className="w-6 h-6" />
                <span className="font-medium">{coin.coin_name}</span>
                <span className="text-gray-400 text-xs">{coin.ticker?.toUpperCase()}</span>
              </td>
              <td className="px-4 py-3 text-right font-mono">${coin.price_usd?.toLocaleString()}</td>
              <PctCell val={coin.pct_change_1h} />
              <PctCell val={coin.pct_change_24h} />
              <PctCell val={coin.pct_change_7d} />
              <td className="px-4 py-3 text-right">{fmtBig(coin.market_cap_usd)}</td>
              <td className="px-4 py-3 text-right">{fmtBig(coin.volume_24h_usd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PctCell({ val }) {
  const color = val == null ? 'text-gray-400' : val >= 0 ? 'text-green-600' : 'text-red-500'
  return (
    <td className={`px-4 py-3 text-right font-medium ${color}`}>
      {val == null ? '—' : `${val > 0 ? '+' : ''}${val.toFixed(2)}%`}
    </td>
  )
}

const fmtBig = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
  notation: 'compact', maximumFractionDigits: 1 }).format(n)