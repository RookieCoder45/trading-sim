// components/TradePanel.js
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTradingStore } from '../store/tradingStore';

export default function TradePanel({ stock }) {
  const [shares, setShares] = useState(1);
  const [tradeType, setTradeType] = useState('BUY');
  const executeTrade = useTradingStore((state) => state.executeTrade);
  const portfolio = useTradingStore((state) => state.portfolio);
  const currentHolding = portfolio.holdings[stock.symbol] || { shares: 0 };

  const totalCost = stock.price * shares;
  const canBuy = portfolio.balance >= totalCost;
  const canSell = currentHolding.shares >= shares;

  const handleTrade = () => {
    if (shares <= 0) {
      toast.error('Please enter valid number of shares');
      return;
    }

    const result = executeTrade(stock.symbol, tradeType, shares);
    
    if (result.success) {
      toast.success(result.message);
      setShares(1);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="trading-card">
      <h3 className="text-xl font-bold mb-4">Trade {stock.symbol}</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Trade Type</label>
          <div className="flex gap-2">
            <button
              onClick={() => setTradeType('BUY')}
              className={`flex-1 py-2 rounded-lg font-semibold transition ${
                tradeType === 'BUY'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              BUY
            </button>
            <button
              onClick={() => setTradeType('SELL')}
              className={`flex-1 py-2 rounded-lg font-semibold transition ${
                tradeType === 'SELL'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              SELL
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Shares</label>
          <input
            type="number"
            value={shares}
            onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 0))}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
            min="1"
          />
        </div>

        <div className="bg-gray-700 rounded-lg p-3">
          <div className="flex justify-between mb-2">
            <span>Current Price:</span>
            <span className="font-bold">${stock.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span>Total Cost:</span>
            <span className="font-bold">${totalCost.toFixed(2)}</span>
          </div>
          {tradeType === 'BUY' && (
            <div className="flex justify-between">
              <span>Remaining Balance:</span>
              <span className={canBuy ? 'text-green-500' : 'text-red-500'}>
                ${(portfolio.balance - totalCost).toFixed(2)}
              </span>
            </div>
          )}
          {tradeType === 'SELL' && (
            <div className="flex justify-between">
              <span>Available Shares:</span>
              <span className={canSell ? 'text-green-500' : 'text-red-500'}>
                {currentHolding.shares}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={handleTrade}
          disabled={(tradeType === 'BUY' && !canBuy) || (tradeType === 'SELL' && !canSell)}
          className={`w-full py-3 rounded-lg font-bold transition ${
            tradeType === 'BUY'
              ? 'bg-green-600 hover:bg-green-700 disabled:bg-gray-600'
              : 'bg-red-600 hover:bg-red-700 disabled:bg-gray-600'
          } disabled:cursor-not-allowed`}
        >
          {tradeType === 'BUY' ? 'BUY' : 'SELL'} {shares} SHARES
        </button>
      </div>
    </div>
  );
}