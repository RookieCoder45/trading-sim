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

/* =========================
   CORE ENGINE FUNCTIONS
========================= */

function monteCarloRun(params, iterations = 200) {
  const results = [];

  for (let i = 0; i < iterations; i++) {
    let bal = params.startBalance;
    let peak = bal;

    for (let t = 0; t < params.trades; t++) {
      const risk = bal * (params.riskPercent / 100);
      const win = Math.random() < params.winRate / 100;

      if (win) {
        bal += risk * params.rewardR;
      } else {
        bal -= risk;
      }

      if (bal > peak) peak = bal;
      if (bal <= 0) break;
    }

    results.push({
      final: bal,
      maxDD: ((peak - bal) / peak) * 100,
    });
  }

  return results;
}

function optimizeStrategy(baseParams) {
  const results = [];

  for (let r = 0.5; r <= 5; r += 0.5) {
    const sim = monteCarloRun(
      { ...baseParams, rewardR: r },
      50
    );

    const avg =
      sim.reduce((a, b) => a + b.final, 0) / sim.length;

    results.push({
      rewardR: r,
      avgFinal: avg,
    });
  }

  return results;
}

/* =========================
   MAIN COMPONENT
========================= */

export default function AdvancedSim() {
  // Inputs
  const [balance, setBalance] = useState(50000);
  const [riskPercent, setRiskPercent] = useState(1);
  const [rewardR, setRewardR] = useState(2);
  const [winRate, setWinRate] = useState(45);
  const [trades, setTrades] = useState(2000);

  // Outputs
  const [equity, setEquity] = useState([50000]);
  const [drawdown, setDrawdown] = useState([0]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("");

  const running = useRef(false);

  /* =========================
     MAIN SIMULATION
  ========================= */

  async function run() {
    running.current = true;

    let bal = balance;
    let peak = bal;

    let wins = 0;
    let losses = 0;

    let grossProfit = 0;
    let grossLoss = 0;

    const eq = [bal];
    const dd = [0];

    setStatus("Running simulation...");

    for (let i = 0; i < trades; i++) {
      if (!running.current) break;

      const risk = bal * (riskPercent / 100);
      const win = Math.random() < winRate / 100;

      if (win) {
        bal += risk * rewardR;
        grossProfit += risk * rewardR;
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
        setStatus("Account liquidated 💀");
        break;
      }
    }

    running.current = false;

    const profitFactor =
      grossLoss === 0 ? grossProfit : grossProfit / grossLoss;

    const expectancy =
      (grossProfit - grossLoss) / trades;

    const winRateActual =
      wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;

    setEquity([...eq]);
    setDrawdown([...dd]);

    setStats({
      finalBalance: bal,
      maxDrawdown: Math.max(...dd),
      profitFactor,
      expectancy,
      winRateActual,
      trades: wins + losses,
    });

    setStatus("Simulation complete");
  }

  function stop() {
    running.current = false;
    setStatus("Stopped");
  }

  /* =========================
     MONTE CARLO MODE
  ========================= */

  function runMonteCarlo() {
    const results = monteCarloRun({
      startBalance: balance,
      riskPercent,
      rewardR,
      winRate,
      trades,
    }, 200);

    const avg =
      results.reduce((a, b) => a + b.final, 0) / results.length;

    setStats({
      finalBalance: avg,
      maxDrawdown:
        results.reduce((a, b) => Math.max(a, b.maxDD), 0),
      profitFactor: 0,
      expectancy: 0,
      winRateActual: winRate,
      trades,
    });

    setStatus("Monte Carlo complete (200 runs)");
  }

  /* =========================
     OPTIMIZER MODE
  ========================= */

  function runOptimizer() {
    const results = optimizeStrategy({
      startBalance: balance,
      riskPercent,
      winRate,
      trades,
    });

    console.log("Optimization results:", results);
    setStatus("Optimizer complete (check console)");
  }

  /* =========================
     UI
  ========================= */

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Advanced Trading Simulator</h1>

      <div style={styles.grid}>

        {/* LEFT PANEL */}
        <div style={styles.card}>
          <h3 style={styles.section}>Account Settings</h3>

          <label>Starting Balance ($)</label>
          <input
            type="number"
            value={balance}
            onChange={(e) => setBalance(+e.target.value)}
            style={styles.input}
          />

          <h3 style={styles.section}>Strategy Settings</h3>

          <label>Risk per Trade (%)</label>
          <input
            type="number"
            value={riskPercent}
            onChange={(e) => setRiskPercent(+e.target.value)}
            style={styles.input}
          />

          <label>Reward (R Multiple)</label>
          <input
            type="number"
            step="0.1"
            value={rewardR}
            onChange={(e) => setRewardR(+e.target.value)}
            style={styles.input}
          />

          <label>Win Rate (%)</label>
          <input
            type="number"
            value={winRate}
            onChange={(e) => setWinRate(+e.target.value)}
            style={styles.input}
          />

          <label>Number of Trades</label>
          <input
            type="number"
            value={trades}
            onChange={(e) => setTrades(+e.target.value)}
            style={styles.input}
          />

          <div style={styles.buttons}>
            <button onClick={run} style={styles.start}>
              Run
            </button>

            <button onClick={runMonteCarlo} style={styles.start}>
              Monte Carlo
            </button>

            <button onClick={runOptimizer} style={styles.start}>
              Optimize
            </button>

            <button onClick={stop} style={styles.stop}>
              Stop
            </button>
          </div>

          <p style={styles.status}>{status}</p>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.card}>

          {stats && (
            <div style={styles.stats}>
              <div>💰 Final: ${stats.finalBalance.toFixed(2)}</div>
              <div>📉 Max DD: {stats.maxDrawdown.toFixed(2)}%</div>
              <div>📊 PF: {stats.profitFactor.toFixed(2)}</div>
              <div>⚡ Expectancy: ${stats.expectancy.toFixed(2)}</div>
              <div>🏆 Win Rate: {stats.winRateActual.toFixed(1)}%</div>
              <div>🔁 Trades: {stats.trades}</div>
            </div>
          )}

          <div style={{ height: 300 }}>
            <Line
              data={{
                labels: equity.map((_, i) => i),
                datasets: [{
                  label: "Equity",
                  data: equity,
                  borderColor: "#6366f1",
                  pointRadius: 0,
                }],
              }}
            />
          </div>

          <div style={{ height: 200, marginTop: 20 }}>
            <Line
              data={{
                labels: drawdown.map((_, i) => i),
                datasets: [{
                  label: "Drawdown %",
                  data: drawdown,
                  borderColor: "#ef4444",
                  pointRadius: 0,
                }],
              }}
            />
          </div>

        </div>
      </div>
    </div>
  );
}

/* =========================
   STYLES
========================= */

const styles = {
  page: {
    background: "#0f172a",
    minHeight: "100vh",
    color: "white",
    padding: 20,
    fontFamily: "system-ui",
  },
  title: {
    textAlign: "center",
    marginBottom: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "350px 1fr",
    gap: 20,
  },
  card: {
    background: "rgba(255,255,255,0.06)",
    padding: 20,
    borderRadius: 12,
  },
  section: {
    color: "#a5b4fc",
    marginTop: 20,
  },
  input: {
    width: "100%",
    padding: 10,
    marginBottom: 10,
  },
  buttons: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 10,
  },
  start: {
    padding: 10,
    background: "#6366f1",
    color: "white",
    border: 0,
    borderRadius: 6,
    cursor: "pointer",
  },
  stop: {
    padding: 10,
    background: "#ef4444",
    color: "white",
    border: 0,
    borderRadius: 6,
    cursor: "pointer",
  },
  status: {
    marginTop: 10,
    fontSize: 12,
    opacity: 0.7,
  },
  stats: {
    marginBottom: 15,
    fontSize: 14,
    lineHeight: 1.7,
  },
};