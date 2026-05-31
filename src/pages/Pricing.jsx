import React, { useState } from 'react';

const plans = [
  {
    name: 'Starter',
    price: '$0',
    period: '/month',
    desc: 'Best for individuals and small teams starting out.',
    features: ['Up to 3 projects', 'Basic task tracking', 'Email support'],
    highlight: false,
    page: 'login',
    btnLabel: 'Get Started Free',
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/user/month',
    desc: 'For growing teams that need advanced collaboration.',
    features: ['Unlimited projects', 'Advanced analytics', 'Priority support'],
    highlight: true,
    page: 'login',
    btnLabel: 'Start Pro',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For organizations requiring control and scale.',
    features: ['SAML/SSO integration', 'Role management', 'Dedicated success manager'],
    highlight: false,
    page: 'login',
    btnLabel: 'Contact Sales',
  },
];

const Pricing = ({ onNavigate }) => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const handlePlanClick = (plan) => {
    if (onNavigate) {
      onNavigate(plan.page);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <section style={styles.hero}>
          <p style={styles.eyebrow}>Flexible Plans</p>
          <h1 style={styles.title}>Simple, Transparent Pricing</h1>
          <p style={styles.subtitle}>
            Choose the right plan for your team today and upgrade as your workflow grows.
          </p>
        </section>

        <div style={styles.grid}>
          {plans.map((plan, index) => (
            <article
              key={plan.name}
              style={{
                ...styles.card,
                ...(plan.highlight ? styles.highlightCard : {}),
                ...(hoveredCard === index ? styles.cardHover : {}),
                cursor: 'pointer',
              }}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => handlePlanClick(plan)}
            >
              {plan.highlight && <div style={styles.badge}>Most Popular</div>}
              
              <h3 style={styles.planName}>{plan.name}</h3>
              <p style={styles.planPrice}>
                {plan.price}
                <span style={styles.period}>{plan.period}</span>
              </p>
              <p style={styles.planDesc}>{plan.desc}</p>
              
              <ul style={styles.featureList}>
                {plan.features.map((feature) => (
                  <li key={feature} style={styles.featureItem}>
                    <span style={styles.checkIcon}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                type="button"
                style={plan.highlight ? styles.primaryBtn : styles.secondaryBtn}
                onClick={(e) => { e.stopPropagation(); handlePlanClick(plan); }}
                onMouseEnter={(e) => {
                  if (plan.highlight) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 20px rgba(139,92,246,0.4)';
                  } else {
                    e.target.style.background = '#f8fafc';
                    e.target.style.borderColor = 'rgba(99,102,241,0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (plan.highlight) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 16px rgba(139,92,246,0.35)';
                  } else {
                    e.target.style.background = 'rgba(255,255,255,0.90)';
                    e.target.style.borderColor = 'rgba(99,102,241,0.20)';
                  }
                }}
              >
                {plan.btnLabel}
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: `
      radial-gradient(circle at 0% 0%, rgba(245,158,11,0.10), transparent 40%),
      radial-gradient(circle at 100% 0%, rgba(59,130,246,0.10), transparent 50%),
      linear-gradient(160deg, #f8fafc 0%, #f1f5f9 50%, #eef2f7 100%)
    `,
    padding: '64px 24px 80px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  container: {
    maxWidth: 1120,
    width: '100%',
    margin: '0 auto',
  },
  hero: {
    background: 'rgba(255,255,255,0.70)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.85)',
    borderRadius: 20,
    padding: '40px 32px',
    boxShadow: '0 8px 32px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04)',
    marginBottom: 32,
    textAlign: 'center',
  },
  eyebrow: {
    margin: 0,
    textTransform: 'uppercase',
    color: '#6366f1',
    fontWeight: 700,
    fontSize: 12,
    letterSpacing: '1.5px',
  },
  title: {
    margin: '12px 0 0 0',
    color: '#0f172a',
    fontSize: 40,
    fontWeight: 800,
    letterSpacing: '-1px',
    lineHeight: 1.1,
  },
  subtitle: {
    margin: '16px auto 0',
    color: '#5f667a',
    maxWidth: 560,
    lineHeight: 1.7,
    fontSize: 17,
  },
  grid: {
    display: 'grid',
    gap: 24,
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    alignItems: 'stretch',
  },
  card: {
    borderRadius: 20,
    padding: '36px 32px',
    background: 'rgba(255,255,255,0.65)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.80)',
    boxShadow: '0 4px 20px rgba(15,23,42,0.05), 0 1px 3px rgba(15,23,42,0.03)',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.35s ease',
    overflow: 'hidden',
  },
  cardHover: {
    transform: 'translateY(-6px)',
    boxShadow: '0 20px 40px rgba(15,23,42,0.10), 0 8px 16px rgba(15,23,42,0.05)',
  },
  highlightCard: {
    background: 'rgba(255,255,255,0.85)',
    border: '1px solid rgba(139,92,246,0.20)',
    boxShadow: '0 8px 32px rgba(99,102,241,0.12), 0 1px 3px rgba(99,102,241,0.08)',
    transform: 'scale(1.02)',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 24,
    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    color: '#fff',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.5px',
    padding: '6px 14px',
    borderRadius: '0 0 10px 10px',
    boxShadow: '0 4px 12px rgba(139,92,246,0.30)',
    textTransform: 'uppercase',
  },
  planName: {
    margin: 0,
    color: '#0f172a',
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: '-0.3px',
  },
  planPrice: {
    margin: '16px 0 0 0',
    color: '#111827',
    fontSize: 42,
    fontWeight: 800,
    letterSpacing: '-1px',
    lineHeight: 1,
  },
  period: {
    color: '#6b7280',
    fontSize: 15,
    fontWeight: 500,
    marginLeft: 4,
    letterSpacing: '-0.2px',
  },
  planDesc: {
    margin: '12px 0 0 0',
    color: '#5f667a',
    fontSize: 15,
    lineHeight: 1.6,
  },
  featureList: {
    margin: '28px 0 32px 0',
    padding: 0,
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    flex: 1,
  },
  featureItem: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
    color: '#4b5563',
    fontSize: 15,
    lineHeight: 1.5,
  },
  checkIcon: {
    color: '#4f46e5',
    fontWeight: 800,
    flexShrink: 0,
    marginTop: 1,
    display: 'flex',
    alignItems: 'center',
  },
  primaryBtn: {
    border: 'none',
    borderRadius: 12,
    padding: '14px 20px',
    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: 'pointer',
    width: '100%',
    transition: 'all 0.25s ease',
    boxShadow: '0 4px 16px rgba(139,92,246,0.35)',
    letterSpacing: '-0.2px',
  },
  secondaryBtn: {
    border: '1.5px solid rgba(99,102,241,0.20)',
    borderRadius: 12,
    padding: '14px 20px',
    background: 'rgba(255,255,255,0.90)',
    color: '#1f2937',
    fontWeight: 600,
    fontSize: 15,
    cursor: 'pointer',
    width: '100%',
    transition: 'all 0.25s ease',
    letterSpacing: '-0.2px',
  },
};

export default Pricing;