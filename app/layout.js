"use client";

import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Coin Toss" },
    { href: "/trading", label: "Trading" },
    { href: "/advanced-sim", label: "Advanced" },
  ];

  return (
    <html lang="en">
      <body style={styles.body}>

        <nav style={styles.nav}>
          <div style={styles.glow} />

          {links.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  ...styles.link,
                  color: active ? "white" : "#94a3b8",
                }}
              >
                {active && <span style={styles.activePill} />}
                <span style={{ position: "relative", zIndex: 2 }}>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <main style={{ paddingTop: 100 }}>{children}</main>
      </body>
    </html>
  );
}

const styles = {
  body: {
    margin: 0,
    fontFamily: "sans-serif",
    background: "#0f172a",
    color: "white",
  },

  nav: {
    position: "fixed",
    top: 20,
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    gap: 10,
    padding: "8px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.06)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(255,255,255,0.1)",
    zIndex: 1000,
    boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
    overflow: "hidden",
  },

  glow: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 50% 0%, rgba(99,102,241,0.25), transparent 60%)",
    pointerEvents: "none",
  },

  link: {
    position: "relative",
    textDecoration: "none",
    padding: "8px 18px",
    borderRadius: 999,
    fontSize: 14,
    transition: "all 0.25s ease",
    zIndex: 1,
  },

  activePill: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    borderRadius: 999,
    boxShadow: "0 8px 20px rgba(99,102,241,0.4)",
    animation: "pop 0.25s ease",
    zIndex: 0,
  },
};