import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import MarketSummary from './components/MarketSummary'
import CoinTable from './components/CoinTable'
import PriceChart from './components/PriceChart'
import RealtimeTicker from './components/RealtimeTicker'

export default function App() {
  const [selectedCoin, setSelectedCoin] = useState('bitcoin')
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const queryClient = useQueryClient()

  // Update the "last updated" timestamp every time data refreshes
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated(new Date())
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    queryClient.invalidateQueries()  // forces all queries to refetch immediately
    setLastUpdated(new Date())
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Live Binance ticker bar */}
      <RealtimeTicker />

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              Crypto Analytics Platform
            </h1>
            <p className="text-gray-500 text-sm">
              Live data from CoinGecko & Binance
            </p>
          </div>

          {/* Last updated + manual refresh */}
          <div className="text-right">
            <p className="text-xs text-gray-400 mb-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
            <button
              onClick={handleRefresh}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ↺ Refresh Now
            </button>
          </div>
        </div>

        {/* Market summary banner */}
        <MarketSummary />

        {/* Coin selector tabs */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {['bitcoin','ethereum','binancecoin','solana','ripple','cardano','dogecoin'].map(coin => (
            <button
              key={coin}
              onClick={() => setSelectedCoin(coin)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCoin === coin
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border hover:bg-gray-50'
              }`}
            >
              {coin.charAt(0).toUpperCase() + coin.slice(1)}
            </button>
          ))}
        </div>

        {/* Price chart for selected coin */}
        <div className="mb-6">
          <PriceChart coinId={selectedCoin} />
        </div>

        {/* Leaderboard */}
        <h2 className="text-xl font-semibold mb-3">Market Leaderboard</h2>
        <CoinTable onSelectCoin={setSelectedCoin} />

      </div>
    </div>
  )
}