"use client";

import { useRef, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip);

export default function TradingEnginePro() {
  // Inputs
  const [balance, setBalance] = useState(1000);
  const [risk, setRisk] = useState(10);
  const [reward, setReward] = useState(2);
  const [winRate, setWinRate] = useState(50);
  const [trades, setTrades] = useState(1000);

  const [preset, setPreset] = useState("balanced");

  // Outputs
  const [equity, setEquity] = useState([1000]);
  const [drawdown, setDrawdown] = useState([0]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("");

  const running = useRef(false);

  function applyPreset(type) {
    setPreset(type);

    if (type === "casino") {
      setWinRate(48);
      setReward(2.2);
      setRisk(10);
    }

    if (type === "balanced") {
      setWinRate(50);
      setReward(2);
      setRisk(10);
    }

    if (type === "aggressive") {
      setWinRate(42);
      setReward(3);
      setRisk(15);
    }
  }

  async function runSimulation() {
    running.current = true;

    let bal = balance;
    let peak = balance;

    let wins = 0;
    let losses = 0;

    let grossProfit = 0;
    let grossLoss = 0;

    const eq = [bal];
    const dd = [0];

    setStatus("Running simulation...");

    for (let i = 0; i < trades; i++) {
      if (!running.current) break;

      const win = Math.random() < winRate / 100;

      if (win) {
        const pnl = risk * reward;
        bal += pnl;
        grossProfit += pnl;
        wins++;
      } else {
        bal -= risk;
        grossLoss += risk;
        losses++;
      }

      if (bal > peak) peak = bal;

      const ddVal = ((peak - bal) / peak) * 100;

      eq.push(bal);
      dd.push(ddVal);

      if (i % 50 === 0) {
        setEquity([...eq]);
        setDrawdown([...dd]);
      }

      await new Promise((r) => setTimeout(r, 0));

      if (bal <= 0) {
        setStatus("Account blown 💀");
        break;
      }
    }

    running.current = false;

    const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss;
    const expectancy = (grossProfit - grossLoss) / trades;
    const winrateFinal = (wins / (wins + losses)) * 100;

    setEquity([...eq]);
    setDrawdown([...dd]);

    setStats({
      finalBalance: bal,
      maxDrawdown: Math.max(...dd),
      profitFactor,
      expectancy,
      winrateFinal,
    });

    setStatus("Simulation complete");
  }

  function stop() {
    running.current = false;
    setStatus("Stopped");
  }

  const equityChart = {
    labels: equity.map((_, i) => i),
    datasets: [
      {
        label: "Equity",
        data: equity,
        borderColor: "#6366f1",
        borderWidth: 2,
        pointRadius: 0,
      },
    ],
  };

  const ddChart = {
    labels: drawdown.map((_, i) => i),
    datasets: [
      {
        label: "Drawdown %",
        data: drawdown,
        borderColor: "#ef4444",
        borderWidth: 1,
        pointRadius: 0,
      },
    ],
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Pro Trading Engine</h1>

      <div style={styles.grid}>

        {/* LEFT */}
        <div style={styles.card}>

          <h3 style={styles.section}>Preset Strategy</h3>

          <select
            value={preset}
            onChange={(e) => applyPreset(e.target.value)}
            style={styles.input}
          >
            <option value="casino">Casino (High Risk)</option>
            <option value="balanced">Balanced</option>
            <option value="aggressive">Aggressive Growth</option>
          </select>

          <h3 style={styles.section}>Account</h3>

          <label>Starting Balance</label>
          <input value={balance} onChange={(e) => setBalance(+e.target.value)} style={styles.input} />

          <label>Number of Trades</label>
          <input value={trades} onChange={(e) => setTrades(+e.target.value)} style={styles.input} />

          <h3 style={styles.section}>Risk Model</h3>

          <label>Risk per Trade ($)</label>
          <input value={risk} onChange={(e) => setRisk(+e.target.value)} style={styles.input} />

          <label>Reward Ratio</label>
          <input value={reward} onChange={(e) => setReward(+e.target.value)} style={styles.input} />

          <label>Win Rate (%)</label>
          <input value={winRate} onChange={(e) => setWinRate(+e.target.value)} style={styles.input} />

          <div style={styles.buttons}>
            <button onClick={runSimulation} style={styles.start}>Run</button>
            <button onClick={stop} style={styles.stop}>Stop</button>
          </div>

          <p style={styles.status}>{status}</p>
        </div>

        {/* RIGHT */}
        <div style={styles.card}>

          {stats && (
            <div style={styles.stats}>
              <div>💰 Final: ${stats.finalBalance.toFixed(2)}</div>
              <div>📉 Max DD: {stats.maxDrawdown.toFixed(2)}%</div>
              <div>📊 Profit Factor: {stats.profitFactor.toFixed(2)}</div>
              <div>⚡ Expectancy: ${stats.expectancy.toFixed(2)}</div>
              <div>🏆 Win Rate: {stats.winrateFinal.toFixed(1)}%</div>
            </div>
          )}

          <div style={{ height: 300 }}>
            <Line data={equityChart} />
          </div>

          <div style={{ height: 200, marginTop: 20 }}>
            <Line data={ddChart} />
          </div>

        </div>
      </div>
    </div>
  );
}

/* STYLES */
const styles = {
  page: { background: "#0f172a", minHeight: "100vh", color: "white", padding: 20 },
  title: { textAlign: "center", marginBottom: 20 },
  grid: { display: "grid", gridTemplateColumns: "350px 1fr", gap: 20 },
  card: { background: "rgba(255,255,255,0.06)", padding: 20, borderRadius: 12 },
  section: { color: "#a5b4fc", marginTop: 20 },
  input: { width: "100%", padding: 10, marginTop: 5, marginBottom: 10 },
  buttons: { display: "flex", gap: 10, marginTop: 10 },
  start: { flex: 1, padding: 10, background: "#6366f1", color: "white", border: 0 },
  stop: { flex: 1, padding: 10, background: "#ef4444", color: "white", border: 0 },
  status: { marginTop: 10, fontSize: 12, opacity: 0.7 },
  stats: { marginBottom: 20, fontSize: 14, lineHeight: 1.6 },
};