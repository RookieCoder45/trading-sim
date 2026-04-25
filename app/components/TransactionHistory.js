// components/TransactionHistory.js
import { format } from 'date-fns';
import { History } from 'lucide-react';
import { useTradingStore } from '../store/tradingStore'; // Add this import

export default function TransactionHistory() {
  const transactions = useTradingStore((state) => state.portfolio.transactions);

  return (
    <div className="trading-card">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5" />
        <h3 className="text-xl font-bold">Transaction History</h3>
      </div>
      
      {transactions.length > 0 ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((tx) => (
            <div key={tx.id} className="bg-gray-700 rounded-lg p-3">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-bold">{tx.symbol}</div>
                  <div className="text-xs text-gray-400">
                    {format(tx.timestamp, 'MM/dd/yyyy HH:mm:ss')}
                  </div>
                </div>
                <div className={`font-bold ${tx.type === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>
                  {tx.type}
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span>{tx.shares} shares @ ${tx.price.toFixed(2)}</span>
                <span>Total: ${tx.total.toFixed(2)}</span>
              </div>
              {tx.profit && (
                <div className={`text-sm mt-1 ${tx.profit >= 0 ? 'price-up' : 'price-down'}`}>
                  Profit: ${tx.profit.toFixed(2)}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-8">
          No transactions yet. Start trading!
        </div>
      )}
    </div>
  );
}