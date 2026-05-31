import React, { useState } from "react";

const features = [
  {
    title: "Smart Task Board",
    desc: "Manage tasks across Todo, In Progress, and Done with drag-and-drop simplicity.",
    icon: "⬡",
    color: "#d946ef",
  },
  {
    title: "Team Collaboration",
    desc: "Assign work, share updates, and keep communication organized in one place.",
    icon: "◈",
    color: "#8b5cf6",
  },
  {
    title: "Custom Priorities",
    desc: "Highlight what matters most using flexible priority systems.",
    icon: "◆",
    color: "#6366f1",
  },
  {
    title: "Live Analytics",
    desc: "Track productivity and sprint performance in real time.",
    icon: "◉",
    color: "#d946ef",
  },
  {
    title: "Role-Based Access",
    desc: "Control permissions for admins, managers, and team members.",
    icon: "⬟",
    color: "#8b5cf6",
  },
  {
    title: "Cloud Sync",
    desc: "Stay synced across all devices with real-time updates.",
    icon: "◎",
    color: "#6366f1",
  },
];

const stats = [
  { value: "6+", label: "Core Features" },
  { value: "1", label: "Unified Workspace" },
  { value: "∞", label: "Team Members" },
  { value: "Real-time", label: "Cloud Sync" },
];

const Features = ({ onNavigate }) => {
  const [hovered, setHovered] = useState(null);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* HERO */}
        <section style={styles.hero}>
          <div style={styles.badge}>PLATFORM FEATURES</div>

          <h1 style={styles.title}>
            Everything your team needs
            <br />
            to <span style={styles.gradientText}>move faster</span>
          </h1>

          <p style={styles.subtitle}>
            A clean workflow system for planning, collaboration, and delivery.
          </p>

          {/* STATS */}
          <div style={styles.statsGrid}>
            {stats.map((s) => (
              <div key={s.label} style={styles.statCard}>
                <div style={styles.statValue}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* GRID */}
        <section style={styles.grid}>
          {features.map((f, i) => (
            <div
              key={f.title}
              style={{
                ...styles.card,
                ...(hovered === i ? styles.cardHover : {}),
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <div
                style={{
                  ...styles.iconBox,
                  background: `${f.color}12`,
                  color: f.color,
                }}
              >
                {f.icon}
              </div>

              <h3 style={styles.cardTitle}>{f.title}</h3>
              <p style={styles.cardDesc}>{f.desc}</p>

              <div
                style={{
                  ...styles.line,
                  background: f.color,
                  opacity: hovered === i ? 1 : 0,
                }}
              />
            </div>
          ))}
        </section>

        {/* CTA */}
        <section style={styles.cta}>
          <h2 style={styles.ctaTitle}>Start building with Dot today</h2>

          <p style={styles.ctaText}>
            Everything you need to manage projects efficiently in one place.
          </p>

          <div style={styles.btnRow}>
            <button
              style={styles.primaryBtn}
              onClick={() => onNavigate("login")}
            >
              Get Started →
            </button>

            <button
              style={styles.secondaryBtn}
              onClick={() => onNavigate("pricing")}
            >
              View Pricing
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Features;

const styles = {
  page: {
    minHeight: "100vh",
    background: "#ffffff",
    padding: "70px 20px",
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },

  hero: {
    textAlign: "center",
    marginBottom: "50px",
  },

  badge: {
    display: "inline-block",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
    padding: "6px 14px",
    borderRadius: "999px",
    background: "#faf5ff",
    color: "#7c3aed",
    border: "1px solid #ede9fe",
    marginBottom: "20px",
  },

  title: {
    fontSize: "clamp(28px, 4vw, 46px)",
    fontWeight: "800",
    color: "#111827",
    lineHeight: "1.1",
    marginBottom: "14px",
  },

  gradientText: {
    background: "linear-gradient(90deg, #d946ef, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  subtitle: {
    fontSize: "15px",
    color: "#6b7280",
    maxWidth: "600px",
    margin: "0 auto 30px",
    lineHeight: "1.7",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "14px",
  },

  statCard: {
    background: "#fff",
    border: "1px solid #f1f5f9",
    padding: "16px",
    borderRadius: "14px",
  },

  statValue: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#7c3aed",
  },

  statLabel: {
    fontSize: "12px",
    color: "#6b7280",
    marginTop: "4px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "18px",
    marginTop: "40px",
  },

  card: {
    background: "#fff",
    border: "1px solid #f1f5f9",
    borderRadius: "16px",
    padding: "22px",
    transition: "0.25s ease",
    position: "relative",
    cursor: "default",
  },

  cardHover: {
    transform: "translateY(-4px)",
    boxShadow: "0 12px 30px rgba(0,0,0,0.06)",
  },

  iconBox: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    marginBottom: "14px",
  },

  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#111827",
  },

  cardDesc: {
    fontSize: "13.5px",
    color: "#6b7280",
    lineHeight: "1.6",
  },

  line: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: "3px",
    width: "100%",
    transition: "0.25s ease",
  },

  cta: {
    textAlign: "center",
    marginTop: "60px",
    padding: "40px 20px",
    borderTop: "1px solid #f3f4f6",
  },

  ctaTitle: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#111827",
    marginBottom: "10px",
  },

  ctaText: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "20px",
  },

  btnRow: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap",
  },

  primaryBtn: {
    background: "linear-gradient(90deg, #d946ef, #8b5cf6)",
    color: "#fff",
    border: "none",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: "700",
    cursor: "pointer",
    fontSize: "14px",
  },

  secondaryBtn: {
    background: "#fff",
    color: "#7c3aed",
    border: "1px solid #e5e7eb",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: "700",
    cursor: "pointer",
    fontSize: "14px",
  },
};