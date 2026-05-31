import React, { useState } from "react";


const SIDEBAR_WIDTH = 280;

const Sidebar = ({ activePage, onNavigate, isOpen, onClose }) => {
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "◫" },
    { key: "kanban", label: "Kanban", icon: "📋" },
    { key: "calendar", label: "Calendar", icon: "📅" },
    { key: "alltasks", label: "All Tasks", icon: "✅" },
    { key: "analytics", label: "Analytics", icon: "📊" },
    { key: "profile", label: "Profile", icon: "◎" },
  
  
  
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 999,
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className="sidebar"
        style={{
          width: `${SIDEBAR_WIDTH}px`,
          minWidth: `${SIDEBAR_WIDTH}px`,
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          zIndex: 1000,

          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",

          padding: "24px",
          background:
            "linear-gradient(180deg, rgba(253,242,248,0.92), rgba(237,233,254,0.92), rgba(219,234,254,0.92))",
          backdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(255,255,255,0.5)",
        }}
      >
        {/* TOP SECTION */}
        <div>
          {/* Logo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "40px",
            }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                borderRadius: "16px",
                background:
                  "linear-gradient(135deg, #8b5cf6, #ec4899, #3b82f6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: "800",
                fontSize: "24px",
              }}
            >
              D
            </div>

            <div>
              <h2 style={{ margin: 0, fontWeight: "800" }}>Dot</h2>
              <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                Workspace
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {navItems.map((item) => {
              const isActive = activePage === item.key;

              return (
                <button
                  key={item.key}
                  onClick={() => { onNavigate(item.key); onClose?.(); }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",

                    padding: "12px 16px",
                    borderRadius: "14px",
                    border: "none",
                    cursor: "pointer",

                    background: isActive
                      ? "rgba(255,255,255,0.8)"
                      : "transparent",

                    color: isActive ? "#7c3aed" : "#4b5563",
                    fontWeight: isActive ? "700" : "500",

                    transition: "0.2s ease",
                    width: "100%",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ fontSize: "18px" }}>{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM CARD */}
        <div
          style={{
            padding: "16px",
            borderRadius: "16px",
            background: "rgba(255,255,255,0.6)",
          }}
        >
          <h4 style={{ margin: 0, fontSize: "14px" }}>Upgrade to Pro</h4>
          <p style={{ fontSize: "11px", color: "#666", marginTop: "4px" }}>
            Unlock premium features
          </p>

          <button
            style={{
              width: "100%",
              marginTop: "12px",
              padding: "10px",
              borderRadius: "10px",
              border: "none",
              background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "12px",
            }}
          >
            Upgrade Now →
          </button>
        </div>
      </aside>

      {/* MOBILE STYLE */}
      <style>{`
        @media (max-width: 1024px) {
          .sidebar {
            transform: ${isOpen ? "translateX(0)" : "translateX(-100%)"};
            transition: 0.3s ease;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;