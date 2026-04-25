// components/Portfolio.js
import { useTradingStore } from '../store/tradingStore';
import { TrendingUp, TrendingDown, DollarSign, Coins } from 'lucide-react';

export default function Portfolio() {
  const portfolio = useTradingStore((state) => state.portfolio);
  const stocks = useTradingStore((state) => state.stocks);
  const getPortfolioValue = useTradingStore((state) => state.getPortfolioValue);
  
  const totalValue = getPortfolioValue();
  const holdingsList = Object.entries(portfolio.holdings).map(([symbol, holding]) => {
    const stock = stocks.find(s => s.symbol === symbol);
    const currentValue = stock ? stock.price * holding.shares : 0;
    const costBasis = holding.averagePrice * holding.shares;
    const profitLoss = currentValue - costBasis;
    const profitLossPercent = (profitLoss / costBasis) * 100;
    
    return {
      symbol,
      shares: holding.shares,
      averagePrice: holding.averagePrice,
      currentPrice: stock?.price || 0,
      currentValue,
      profitLoss,
      profitLossPercent,
    };
  });

  return (
    <div className="trading-card">
      <h3 className="text-xl font-bold mb-4">Portfolio Overview</h3>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-blue-500" />
            <span className="text-gray-400">Cash Balance</span>
          </div>
          <div className="text-2xl font-bold">${portfolio.balance.toFixed(2)}</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="w-5 h-5 text-green-500" />
            <span className="text-gray-400">Total Value</span>
          </div>
          <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
        </div>
      </div>
      
      {holdingsList.length > 0 ? (
        <div className="space-y-3">
          {holdingsList.map((holding) => (
            <div key={holding.symbol} className="bg-gray-700 rounded-lg p-3">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-bold text-lg">{holding.symbol}</div>
                  <div className="text-sm text-gray-400">
                    {holding.shares} shares @ ${holding.averagePrice.toFixed(2)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">${holding.currentValue.toFixed(2)}</div>
                  <div className={holding.profitLoss >= 0 ? 'price-up text-sm' : 'price-down text-sm'}>
                    {holding.profitLoss >= 0 ? '+' : ''}{holding.profitLossPercent.toFixed(2)}%
                  </div>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Current: ${holding.currentPrice.toFixed(2)}</span>
                <span className={holding.profitLoss >= 0 ? 'price-up' : 'price-down'}>
                  P/L: ${holding.profitLoss.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-8">
          No holdings yet. Start trading!
        </div>
      )}
    </div>
  );
}