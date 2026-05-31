import React, { useState, useRef, useEffect } from "react";

const guestNavItems = [
  { key: "home", label: "Home" },
  { key: "features", label: "Features" },
  { key: "solutions", label: "Solutions" },
  { key: "pricing", label: "Pricing" },
];

const Navbar = ({ user, onMenuClick, activePage, onNavigate, role, onLogout }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleNavigate = (key) => {
    onNavigate?.(key);
    setMobileOpen(false);
  };

  const goHome = () => handleNavigate("home");

  return (
    <>
      <style>{`
        .nb-center { display: flex; gap: 4px; }
        .nb-get-started { display: flex; }
        .nb-hamburger { display: none; }
        .nb-role { display: flex; }
        .nb-welcome { display: flex; }

        @media (max-width: 767px) {
          .nb-center { display: none !important; }
          .nb-get-started { display: none !important; }
          .nb-hamburger { display: flex !important; }
          .nb-role { display: none !important; }
          .nb-welcome { display: none !important; }
        }
      `}</style>

      <nav style={styles.nav}>
        {/* LEFT */}
        <div style={styles.left}>
          {user && (
            <button onClick={onMenuClick} style={styles.iconBtn}>☰</button>
          )}
          <div onClick={goHome} style={styles.logoBox}>D</div>
          <div onClick={goHome} style={{ cursor: "pointer" }}>
            <span style={styles.logoText}>Dot</span>
            <br />
            <span style={styles.subText}>Platform</span>
          </div>
        </div>

        {/* CENTER — desktop nav links (guest only) */}
        {!user && (
          <div className="nb-center" style={styles.center}>
            {guestNavItems.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavigate(item.key)}
                  style={{
                    ...styles.link,
                    color: isActive ? "#7c3aed" : "#6b7280",
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* RIGHT */}
        <div style={styles.right}>
          {!user ? (
            <>
              <button
                className="nb-get-started"
                onClick={() => handleNavigate("login")}
                style={styles.primaryBtn}
              >
                Get Started
              </button>

              {/* Mobile hamburger */}
              <button
                className="nb-hamburger"
                onClick={() => setMobileOpen((p) => !p)}
                style={styles.iconBtn}
                aria-label="Toggle menu"
              >
                {mobileOpen ? "✕" : "☰"}
              </button>
            </>
          ) : (
            <div ref={dropdownRef} style={styles.profileWrap}>
              <span className="nb-role" style={styles.role}>
                {role || "member"}
              </span>
              <span className="nb-welcome" style={styles.welcome}>
                Hi, {user?.email?.split("@")[0] || "User"}
              </span>
              <button onClick={() => setProfileOpen((p) => !p)} style={styles.avatar}>
                👤
              </button>
              {profileOpen && (
                <div style={styles.dropdown}>
                  <DropdownItem onClick={() => { onNavigate?.("profile"); setProfileOpen(false); }}>
                    👤 Profile
                  </DropdownItem>
                  <div style={styles.divider} />
                  <DropdownItem onClick={onLogout} danger>
                    🚪 Sign Out
                  </DropdownItem>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* MOBILE DRAWER — guest only */}
      {!user && mobileOpen && (
        <div style={styles.mobileMenu}>
          {guestNavItems.map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleNavigate(item.key)}
                style={{
                  ...styles.mobileLink,
                  color: isActive ? "#7c3aed" : "#374151",
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? "rgba(124,58,237,0.08)" : "transparent",
                }}
              >
                {item.label}
              </button>
            );
          })}
          <div style={styles.mobileDivider} />
          <button
            onClick={() => handleNavigate("login")}
            style={styles.mobileGetStarted}
          >
            Get Started
          </button>
        </div>
      )}
    </>
  );
};

const DropdownItem = ({ children, onClick, danger }) => (
  <div
    onClick={onClick}
    style={{
      padding: "10px 16px",
      cursor: "pointer",
      fontSize: "14px",
      color: danger ? "#dc2626" : "#334155",
    }}
  >
    {children}
  </div>
);

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 1000,
    height: "72px",
    padding: "0 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background:
      "linear-gradient(135deg, rgba(253,242,248,0.88), rgba(237,233,254,0.88), rgba(219,234,254,0.88))",
    backdropFilter: "blur(18px)",
    borderBottom: "1px solid rgba(255,255,255,0.5)",
  },

  left: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexShrink: 0,
  },

  center: {
    alignItems: "center",
  },

  right: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexShrink: 0,
  },

  logoBox: {
    width: "44px",
    height: "44px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #8b5cf6, #ec4899, #3b82f6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontWeight: "800",
    cursor: "pointer",
    flexShrink: 0,
  },

  logoText: {
    fontWeight: 800,
    fontSize: "16px",
  },

  subText: {
    fontSize: "12px",
    color: "#6b7280",
  },

  link: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "15px",
    whiteSpace: "nowrap",
  },

  iconBtn: {
    background: "transparent",
    border: "none",
    fontSize: "22px",
    cursor: "pointer",
    padding: "6px 8px",
    borderRadius: "8px",
    lineHeight: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryBtn: {
    padding: "10px 20px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    whiteSpace: "nowrap",
    alignItems: "center",
  },

  profileWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  role: {
    padding: "6px 12px",
    borderRadius: "999px",
    background: "rgba(124,58,237,0.12)",
    color: "#6d28d9",
    fontSize: "12px",
    fontWeight: "700",
    whiteSpace: "nowrap",
    alignItems: "center",
  },

  welcome: {
    fontSize: "14px",
    color: "#475569",
    whiteSpace: "nowrap",
    alignItems: "center",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "2px solid rgba(139,92,246,0.25)",
    background: "linear-gradient(135deg, #f3e8ff, #e0e7ff)",
    cursor: "pointer",
    fontSize: "18px",
  },

  dropdown: {
    position: "absolute",
    top: "50px",
    right: 0,
    width: "180px",
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    padding: "8px 0",
    zIndex: 100,
  },

  divider: {
    height: "1px",
    background: "#e2e8f0",
    margin: "8px 0",
  },

  mobileMenu: {
    position: "sticky",
    top: "72px",
    zIndex: 999,
    display: "flex",
    flexDirection: "column",
    background: "rgba(255,255,255,0.97)",
    backdropFilter: "blur(16px)",
    borderBottom: "1px solid rgba(139,92,246,0.12)",
    padding: "12px 16px 16px",
    gap: "4px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
  },

  mobileLink: {
    border: "none",
    cursor: "pointer",
    padding: "13px 16px",
    borderRadius: "10px",
    fontSize: "15px",
    textAlign: "left",
    width: "100%",
  },

  mobileDivider: {
    height: "1px",
    background: "#e5e7eb",
    margin: "8px 0",
  },

  mobileGetStarted: {
    padding: "13px 20px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
    width: "100%",
  },
};

export default Navbar;
