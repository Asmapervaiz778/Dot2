import React from "react";

/* ---------------- DATA ---------------- */

const useCases = [
  {
    id: "product",
    title: "Product Teams",
    icon: "📊",
    color: "#7c3aed",
    points: [
      "Sprint & backlog management",
      "Roadmap planning",
      "Release tracking",
    ],
  },
  {
    id: "agency",
    title: "Agencies",
    icon: "💼",
    color: "#6366f1",
    points: [
      "Client project dashboards",
      "Deadline tracking",
      "Team collaboration",
    ],
  },
  {
    id: "startup",
    title: "Startups",
    icon: "🚀",
    color: "#4f46e5",
    points: [
      "Fast execution workflows",
      "Team alignment",
      "Growth tracking",
    ],
  },
];

const stats = [
  { value: "10x", label: "Faster Planning" },
  { value: "99%", label: "On-time Delivery" },
  { value: "1", label: "Unified Workspace" },
];

/* ---------------- COMPONENTS ---------------- */

const StatCard = ({ value, label }) => (
  <div style={styles.statCard}>
    <h3 style={styles.statValue}>{value}</h3>
    <p style={styles.statLabel}>{label}</p>
  </div>
);

const UseCaseCard = ({ item }) => {
  const [hover, setHover] = React.useState(false);

  return (
    <div
      style={{
        ...styles.card,
        ...(hover ? styles.cardHover : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ ...styles.topBar, background: item.color }} />
      <div style={{ ...styles.iconBox, background: `${item.color}15` }}>
        {item.icon}
      </div>
      <h3 style={styles.cardTitle}>{item.title}</h3>

      <ul style={styles.list}>
        {item.points.map((p) => (
          <li key={p} style={styles.listItem}>
            <span style={{ ...styles.check, color: item.color }}>✓</span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
};

const Button = ({ children, variant = "primary", ...props }) => {
  const style =
    variant === "primary" ? styles.primaryBtn : styles.secondaryBtn;

  return (
    <button style={style} {...props}>
      {children}
    </button>
  );
};

/* ---------------- MAIN ---------------- */

const Solutions = ({ onNavigate }) => {
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* HERO */}
        <section style={styles.hero}>
          <span style={styles.badge}>TASK MANAGEMENT SOLUTION</span>

          <h1 style={styles.title}>
            Plan, track, and deliver work
            <br />
            <span style={styles.gradientText}>
              without chaos
            </span>
          </h1>

          <p style={styles.subtitle}>
            A modern platform to organize tasks, collaborate with your team,
            and deliver projects faster — all in one place.
          </p>

          <div style={styles.statsGrid}>
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>
        </section>

        {/* USE CASES */}
        <section style={styles.grid}>
          {useCases.map((item) => (
            <UseCaseCard key={item.id} item={item} />
          ))}
        </section>

        {/* CTA */}
        <section style={styles.cta}>
          <h2 style={styles.ctaTitle}>Start managing your work smarter</h2>
          <p style={styles.ctaText}>
            Improve productivity and deliver projects faster.
          </p>

          <div style={styles.actions}>
            <Button onClick={() => onNavigate("login")}>
              Get Started →
            </Button>

            <Button
              variant="secondary"
              onClick={() => onNavigate("features")}
            >
              See Features
            </Button>
          </div>
        </section>

        {/* FINAL CTA */}
        <section style={styles.finalCta}>
          <h2 style={styles.finalTitle}>
            Ready to transform your workflow?
          </h2>

          <p style={styles.finalText}>
            Join teams already managing their work smarter.
          </p>

          <button style={styles.bigBtn}>
            Start Free Today →
          </button>
        </section>
      </div>
    </div>
  );
};

/* ---------------- STYLES ---------------- */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#ffffff",
    padding: "80px 20px",
    fontFamily: "Inter, sans-serif",
  },

  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },

  hero: {
    textAlign: "center",
    marginBottom: "70px",
  },

  badge: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#7c3aed",
    marginBottom: "14px",
  },

  title: {
    fontSize: "48px",
    fontWeight: "900",
    marginBottom: "18px",
    lineHeight: "1.2",
  },

  /* ✅ FIXED GRADIENT TEXT (NO BOX BUG) */
  gradientText: {
    background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    display: "inline-block",
  },

  subtitle: {
    color: "#6b7280",
    maxWidth: "620px",
    margin: "0 auto",
  },

  statsGrid: {
    display: "flex",
    justifyContent: "center",
    gap: "20px",
    marginTop: "35px",
    flexWrap: "wrap",
  },

  statCard: {
    padding: "16px 24px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    background: "#fafafa",
  },

  statValue: {
    fontSize: "20px",
    fontWeight: "800",
  },

  statLabel: {
    fontSize: "12px",
    color: "#6b7280",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))",
    gap: "22px",
    marginBottom: "70px",
  },

  card: {
    padding: "26px",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    background: "#ffffff",
    transition: "0.25s",
  },

  cardHover: {
    transform: "translateY(-6px)",
    boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
  },

  topBar: { height: "4px", marginBottom: "15px" },

  iconBox: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },

  cardTitle: {
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "12px",
  },

  list: { listStyle: "none", padding: 0 },

  listItem: {
    display: "flex",
    gap: "10px",
    marginBottom: "10px",
    color: "#4b5563",
  },

  check: {
    fontWeight: "bold",
  },

  cta: {
    textAlign: "center",
    paddingTop: "50px",
    borderTop: "1px solid #e5e7eb",
  },

  ctaTitle: {
    fontSize: "26px",
    fontWeight: "800",
  },

  ctaText: {
    color: "#6b7280",
    margin: "10px 0 20px",
  },

  actions: {
    display: "flex",
    justifyContent: "center",
    gap: "14px",
  },

  /* ✅ GRADIENT BUTTONS */
  primaryBtn: {
    background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
    color: "#fff",
    border: "none",
    padding: "13px 22px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
  },

  secondaryBtn: {
    border: "1px solid #e5e7eb",
    padding: "13px 22px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    color: "#7c3aed",
    background: "#fff",
  },

  finalCta: {
    textAlign: "center",
    padding: "80px 20px",
  },

  finalTitle: {
    fontSize: "34px",
    fontWeight: "800",
  },

  finalText: {
    color: "#6b7280",
    margin: "15px 0 25px",
  },

  bigBtn: {
    background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
    color: "#fff",
    padding: "16px 28px",
    borderRadius: "12px",
    border: "none",
    fontWeight: "700",
    cursor: "pointer",
  },
};

export default Solutions;