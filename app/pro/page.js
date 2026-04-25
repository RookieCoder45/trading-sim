// app/page.js
'use client';

import { useEffect } from 'react';
import { useTradingStore } from '../store/tradingStore';
import StockList from '../components/StockList';
import StockChart from '../components/SockChart';
import TradePanel from '../components/TradingPanel';
import Portfolio from '../components/Portfolio';
import TransactionHistory from '../components/TransactionHistory';

export default function Home() {
  const { stocks, selectedStock, setSelectedStock, updateStockPrices, resetPortfolio } = useTradingStore();

  useEffect(() => {
    // Update stock prices every 3 seconds
    const interval = setInterval(() => {
      updateStockPrices();
    }, 3000);

    return () => clearInterval(interval);
  }, [updateStockPrices]);

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-green-500 bg-clip-text text-transparent">
              Advanced Trading Simulator
            </h1>
            <button
              onClick={resetPortfolio}
              className="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg font-semibold transition"
            >
              Reset Portfolio
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Stock List */}
          <div className="lg:col-span-1">
            <StockList
              stocks={stocks}
              onSelectStock={setSelectedStock}
              selectedSymbol={selectedStock?.symbol}
            />
          </div>

          {/* Main Content - Chart and Trading */}
          <div className="lg:col-span-2 space-y-6">
            {selectedStock && (
              <>
                <StockChart
                  data={selectedStock.historicalData || []}
                  stock={selectedStock}
                />
                <TradePanel stock={selectedStock} />
              </>
            )}
          </div>

          {/* Right Sidebar - Portfolio and History */}
          <div className="lg:col-span-1 space-y-6">
            <Portfolio />
            <TransactionHistory />
          </div>
        </div>
      </main>
    </div>
  );
}