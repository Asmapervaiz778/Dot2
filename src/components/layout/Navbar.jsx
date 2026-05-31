import React, { useState, useRef, useEffect } from "react";

const guestNavItems = [
  { key: "home", label: "Home" },
  { key: "features", label: "Features" },
  { key: "solutions", label: "Solutions" },
  { key: "pricing", label: "Pricing" },
];

const Navbar = ({
  user,
  onMenuClick,
  activePage,
  onNavigate,
  role,
  onLogout,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const goHome = () => onNavigate?.("home");

  return (
    <nav style={styles.nav}>
      {/* LEFT */}
      <div style={styles.left}>
        {user && (
          <button onClick={onMenuClick} style={styles.menuBtn}>
            ☰
          </button>
        )}

        {/* Logo */}
        <div onClick={goHome} style={styles.logoBox}>D</div>

        <div onClick={goHome} style={{ cursor: "pointer" }}>
          <span style={{ fontWeight: 800 }}>Dot</span>
          <br />
          <span style={styles.subText}>Platform</span>
        </div>
      </div>

      {/* CENTER */}
      <div className="nav-links" style={styles.center}>
        {!user &&
          guestNavItems.map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNavigate?.(item.key)}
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

        {/* ✅ FIXED BUTTON */}
        {user && (
          <button onClick={goHome} style={styles.primaryBtn}>
            Back to Home
          </button>
        )}
      </div>

      {/* RIGHT */}
      <div style={styles.right}>
        {!user ? (
          <button
            onClick={() => onNavigate?.("login")}
            style={styles.primaryBtn}
          >
            Get Started
          </button>
        ) : (
          <div ref={dropdownRef} style={styles.profileWrap}>
            <span style={styles.role}>{role || "member"}</span>

            <span className="welcome-text" style={styles.welcome}>
              Hi, {user?.email?.split("@")[0] || "User"}
            </span>

            <button
              onClick={() => setOpen((prev) => !prev)}
              style={styles.avatar}
            >
              👤
            </button>

            {open && (
              <div style={styles.dropdown}>
                <DropdownItem onClick={() => onNavigate?.("profile")}>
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

      {/* RESPONSIVE */}
      <style>{`
        @media (max-width: 1024px) {
          .nav-links {
            display: none !important;
          }
        }

        @media (min-width: 768px) {
          .welcome-text {
            display: inline-block !important;
          }
        }
      `}</style>
    </nav>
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
  },

  center: {
    display: "flex",
    gap: "24px",
  },

  right: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  menuBtn: {
    background: "transparent",
    border: "none",
    fontSize: "22px",
    cursor: "pointer",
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
  },

  subText: {
    fontSize: "12px",
    color: "#6b7280",
  },

  link: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    padding: "8px 12px",
    borderRadius: "8px",
  },

  primaryBtn: {
    padding: "10px 20px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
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
  },

  welcome: {
    fontSize: "14px",
    color: "#475569",
    display: "none",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "2px solid rgba(139,92,246,0.25)",
    background: "linear-gradient(135deg, #f3e8ff, #e0e7ff)",
    cursor: "pointer",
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
  },

  divider: {
    height: "1px",
    background: "#e2e8f0",
    margin: "8px 0",
  },
};

export default Navbar;