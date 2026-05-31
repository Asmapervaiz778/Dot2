import React, { useEffect, useState } from "react";
import useAuth from "./components/shared/hooks/useAuth";

import Home from "./pages/Home";
import Login from "./components/auth/Login";

import Dashboard from "./pages/Dashboard";
import Kanban from "./pages/Kanban";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";
import Calendar from "./pages/Calendar";
import AllTasks from "./pages/AllTasks";

import Features from "./pages/Features";
import Solutions from "./pages/Solutions";
import Pricing from "./pages/Pricing";

import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import Footer from "./components/layout/Footer";

const SIDEBAR_WIDTH = 280;

function App() {
  const { user, loading, role, signOut } = useAuth();

  // PAGE STATE
  const [currentPage, setCurrentPage] = useState("home");

  // SIDEBAR STATE
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // =========================
  // AUTO REDIRECT AFTER LOGIN
  // =========================
  useEffect(() => {
    if (user && (currentPage === "home" || currentPage === "login")) {
      setCurrentPage("dashboard");
    }
  }, [user, currentPage]);

  // =========================
  // LOADING SCREEN
  // =========================
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingText}>Loading...</div>
      </div>
    );
  }

  // =========================
  // BEFORE LOGIN
  // =========================
  if (!user) {
    return (
      <div style={styles.app}>
        {/* NAVBAR */}
        <Navbar onNavigate={setCurrentPage} />

        {/* MAIN CONTENT */}
        <main style={styles.publicMain}>
          {currentPage === "home" && (
            <Home onStart={() => setCurrentPage("login")} />
          )}

          {currentPage === "features" && (
            <Features onNavigate={setCurrentPage} />
          )}

          {currentPage === "solutions" && (
            <Solutions onNavigate={setCurrentPage} />
          )}

          {currentPage === "pricing" && (
            <Pricing onNavigate={setCurrentPage} />
          )}

          {currentPage === "login" && (
            <Login onBack={() => setCurrentPage("home")} />
          )}
        </main>

        {/* FOOTER */}
        <Footer />
      </div>
    );
  }

  // =========================
  // AFTER LOGIN
  // =========================
  return (
    <div style={styles.dashboardLayout}>
      <style>{`
        @media (max-width: 1024px) {
          .app-main-area {
            margin-left: 0 !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* SIDEBAR */}
      <Sidebar
        activePage={currentPage}
        onNavigate={setCurrentPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* MAIN AREA */}
      <main className="app-main-area" style={styles.mainArea}>
        {/* NAVBAR */}
        <Navbar
          user={user}
          role={role}
          onNavigate={setCurrentPage}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onProfileClick={() => setCurrentPage("profile")}
          onLogout={signOut}
        />

        {/* CONTENT */}
        <div style={styles.content}>
          {currentPage === "dashboard" && (
            <Dashboard onNavigate={setCurrentPage} />
          )}

          {currentPage === "kanban" && <Kanban />}
          {currentPage === "calendar" && <Calendar />}

          {currentPage === "alltasks" && <AllTasks />}

          {currentPage === "analytics" && <Analytics />}

          {currentPage === "profile" && <Profile />}

          {currentPage === "features" && (
            <Features onNavigate={setCurrentPage} />
          )}

          {currentPage === "solutions" && (
            <Solutions onNavigate={setCurrentPage} />
          )}

          {currentPage === "pricing" && (
            <Pricing onNavigate={setCurrentPage} />
          )}
        </div>

        {/* FOOTER */}
        <Footer />
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background:
      "linear-gradient(90deg, #f2dede 0%, #e7e1f4 45%, #dde7f7 100%)",
  },

  loadingContainer: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(90deg, #f2dede 0%, #e7e1f4 45%, #dde7f7 100%)",
  },

  loadingText: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#7c3aed",
    fontFamily: "Inter, sans-serif",
  },

  publicMain: {
    flex: 1,
  },

  dashboardLayout: {
    display: "flex",
    minHeight: "100vh",
    background:
      "linear-gradient(90deg, #f2dede 0%, #e7e1f4 45%, #dde7f7 100%)",
  },

  mainArea: {
    flex: 1,
    marginLeft: `${SIDEBAR_WIDTH}px`,
    width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },

  content: {
    flex: 1,
    padding: "24px",
  },
};

export default App;