// components/StockChart.js
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function StockChart({ data, stock }) {
  const chartData = data.map(point => ({
    date: format(point.timestamp, 'MM/dd'),
    price: point.price,
    volume: point.volume,
  }));

  const isPositive = stock.change >= 0;

  return (
    <div className="trading-card">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-xl font-bold">{stock.symbol}</h3>
          <p className="text-gray-400">{stock.name}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">${stock.price.toFixed(2)}</div>
          <div className={stock.change >= 0 ? 'price-up' : 'price-down'}>
            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="date" stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" domain={['auto', 'auto']} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
            labelStyle={{ color: '#F3F4F6' }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke={isPositive ? '#10B981' : '#EF4444'}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}