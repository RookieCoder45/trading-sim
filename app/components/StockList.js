// components/StockList.js
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StockList({ stocks, onSelectStock, selectedSymbol }) {
  return (
    <div className="trading-card">
      <h3 className="text-xl font-bold mb-4">Market Overview</h3>
      <div className="space-y-2">
        {stocks.map((stock) => (
          <button
            key={stock.symbol}
            onClick={() => onSelectStock(stock)}
            className={`w-full text-left p-3 rounded-lg transition ${
              selectedSymbol === stock.symbol
                ? 'bg-blue-600'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="font-bold">{stock.symbol}</div>
                <div className="text-xs text-gray-400">{stock.name}</div>
              </div>
              <div className="text-right">
                <div className="font-bold">${stock.price.toFixed(2)}</div>
                <div className={`flex items-center gap-1 text-sm ${
                  stock.change >= 0 ? 'price-up' : 'price-down'
                }`}>
                  {stock.change >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {stock.changePercent.toFixed(2)}%
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}