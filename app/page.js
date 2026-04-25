"use client";

import { useState } from "react";

export default function Page() {
  const [tossCount, setTossCount] = useState(10);
  const [heads, setHeads] = useState(0);
  const [tails, setTails] = useState(0);
  const [status, setStatus] = useState("");
  const [running, setRunning] = useState(false);

  async function runSimulation() {
    if (!tossCount || tossCount < 1) {
      setStatus("Enter a valid number of tosses.");
      return;
    }

    setRunning(true);
    setStatus("Simulating...");

    let h = 0;
    let t = 0;

    const chunkSize = 500000;

    for (let i = 0; i < tossCount; i += chunkSize) {
      const size = Math.min(chunkSize, tossCount - i);

      for (let j = 0; j < size; j++) {
        if (Math.random() < 0.5) h++;
        else t++;
      }

      await new Promise((r) => setTimeout(r, 0));
      setStatus(
        `Simulating... ${Math.round(((i + size) / tossCount) * 100)}%`
      );
    }

    setHeads(h);
    setTails(t);
    setStatus(`Done! ${tossCount.toLocaleString()} tosses complete.`);
    setRunning(false);
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Coin Toss Simulator</h1>

      <div style={styles.card}>
        <input
          type="number"
          value={tossCount}
          onChange={(e) => setTossCount(Number(e.target.value))}
          style={styles.input}
        />

        <button
          onClick={runSimulation}
          disabled={running}
          style={styles.button}
        >
          {running ? "Running..." : "Run Simulation"}
        </button>

        <p style={styles.status}>{status}</p>
      </div>

      <div style={styles.results}>
        <div>🟡 Heads: {heads.toLocaleString()}</div>
        <div>🔵 Tails: {tails.toLocaleString()}</div>
        <div>
          📊 Heads %:{" "}
          {heads + tails
            ? ((heads / (heads + tails)) * 100).toFixed(2)
            : 0}
          %
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#0f172a",
    color: "white",
    fontFamily: "sans-serif",
    padding: 20,
  },
  title: {
    fontSize: 32,
    marginBottom: 20,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    background: "rgba(255,255,255,0.05)",
    padding: 20,
    borderRadius: 12,
    width: 300,
  },
  input: {
    padding: 10,
    borderRadius: 8,
    border: "1px solid #333",
  },
  button: {
    padding: 10,
    borderRadius: 8,
    border: "none",
    background: "#6366f1",
    color: "white",
    cursor: "pointer",
  },
  status: {
    fontSize: 12,
    opacity: 0.7,
  },
  results: {
    marginTop: 20,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
};