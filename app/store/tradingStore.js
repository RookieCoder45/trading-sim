// store/tradingStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initialStocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 175.34, change: 2.45, changePercent: 1.42, volume: 52400000, high: 176.80, low: 173.20 },
  { symbol: 'GOOGL', name: 'Google', price: 138.21, change: -1.23, changePercent: -0.88, volume: 18700000, high: 139.50, low: 137.80 },
  { symbol: 'MSFT', name: 'Microsoft', price: 378.85, change: 5.67, changePercent: 1.52, volume: 22100000, high: 380.00, low: 375.50 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 245.67, change: -8.45, changePercent: -3.33, volume: 98700000, high: 252.00, low: 244.00 },
  { symbol: 'AMZN', name: 'Amazon', price: 145.89, change: 2.34, changePercent: 1.63, volume: 34500000, high: 147.20, low: 144.50 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 822.34, change: 25.67, changePercent: 3.22, volume: 45600000, high: 835.00, low: 810.00 },
];

const generateHistoricalData = (basePrice) => {
  const data = [];
  let price = basePrice;
  for (let i = 0; i < 30; i++) {
    price = price * (1 + (Math.random() - 0.5) * 0.05);
    data.push({
      timestamp: Date.now() - (29 - i) * 24 * 60 * 60 * 1000,
      price: parseFloat(price.toFixed(2)),
      volume: Math.floor(Math.random() * 10000000) + 1000000,
    });
  }
  return data;
};

export const useTradingStore = create(
  persist(
    (set, get) => ({
      stocks: initialStocks.map(stock => ({
        ...stock,
        historicalData: generateHistoricalData(stock.price)
      })),
      portfolio: {
        balance: 100000,
        holdings: {},
        transactions: [],
      },
      selectedStock: initialStocks[0],
      
      updateStockPrices: () => {
        set((state) => ({
          stocks: state.stocks.map(stock => {
            const volatility = 0.02;
            const change = (Math.random() - 0.5) * volatility * stock.price;
            const newPrice = Math.max(0.01, stock.price + change);
            const changePercent = (change / stock.price) * 100;
            
            return {
              ...stock,
              price: parseFloat(newPrice.toFixed(2)),
              change: parseFloat(change.toFixed(2)),
              changePercent: parseFloat(changePercent.toFixed(2)),
              high: Math.max(stock.high, newPrice),
              low: Math.min(stock.low, newPrice),
              historicalData: [
                ...stock.historicalData.slice(1),
                {
                  timestamp: Date.now(),
                  price: newPrice,
                  volume: Math.floor(Math.random() * 10000000) + 1000000,
                }
              ]
            };
          }),
        }));
      },
      
      executeTrade: (symbol, type, shares) => {
        const state = get();
        const stock = state.stocks.find(s => s.symbol === symbol);
        if (!stock) return { success: false, message: 'Stock not found' };
        
        const totalCost = stock.price * shares;
        
        if (type === 'BUY') {
          if (state.portfolio.balance < totalCost) {
            return { success: false, message: 'Insufficient funds' };
          }
          
          const currentHolding = state.portfolio.holdings[symbol] || { shares: 0, averagePrice: 0 };
          const newShares = currentHolding.shares + shares;
          const newAveragePrice = ((currentHolding.averagePrice * currentHolding.shares) + totalCost) / newShares;
          
          set((state) => ({
            portfolio: {
              ...state.portfolio,
              balance: state.portfolio.balance - totalCost,
              holdings: {
                ...state.portfolio.holdings,
                [symbol]: {
                  shares: newShares,
                  averagePrice: newAveragePrice,
                }
              },
              transactions: [
                {
                  id: Date.now().toString(),
                  symbol,
                  type: 'BUY',
                  shares,
                  price: stock.price,
                  total: totalCost,
                  timestamp: Date.now(),
                },
                ...state.portfolio.transactions,
              ],
            }
          }));
          
          return { success: true, message: `Bought ${shares} shares of ${symbol}` };
        } 
        
        else if (type === 'SELL') {
          const currentHolding = state.portfolio.holdings[symbol];
          if (!currentHolding || currentHolding.shares < shares) {
            return { success: false, message: 'Insufficient shares' };
          }
          
          const newShares = currentHolding.shares - shares;
          const profit = (stock.price - currentHolding.averagePrice) * shares;
          
          set((state) => ({
            portfolio: {
              ...state.portfolio,
              balance: state.portfolio.balance + totalCost,
              holdings: newShares === 0
                ? Object.fromEntries(
                    Object.entries(state.portfolio.holdings).filter(([key]) => key !== symbol)
                  )
                : {
                    ...state.portfolio.holdings,
                    [symbol]: {
                      ...currentHolding,
                      shares: newShares,
                    }
                  },
              transactions: [
                {
                  id: Date.now().toString(),
                  symbol,
                  type: 'SELL',
                  shares,
                  price: stock.price,
                  total: totalCost,
                  profit,
                  timestamp: Date.now(),
                },
                ...state.portfolio.transactions,
              ],
            }
          }));
          
          return { success: true, message: `Sold ${shares} shares of ${symbol}` };
        }
        
        return { success: false, message: 'Invalid transaction type' };
      },
      
      setSelectedStock: (stock) => set({ selectedStock: stock }),
      
      getPortfolioValue: () => {
        const state = get();
        let holdingsValue = 0;
        for (const [symbol, holding] of Object.entries(state.portfolio.holdings)) {
          const stock = state.stocks.find(s => s.symbol === symbol);
          if (stock) {
            holdingsValue += stock.price * holding.shares;
          }
        }
        return state.portfolio.balance + holdingsValue;
      },
      
      resetPortfolio: () => {
        set({
          portfolio: {
            balance: 100000,
            holdings: {},
            transactions: [],
          }
        });
      },
    }),
    {
      name: 'trading-simulator',
    }
  )
);