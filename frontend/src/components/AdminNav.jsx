import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function AdminNavbar({ notificationCount = 5 }) {
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [adminName, setAdminName] = useState("Admin");
  const location = useLocation();
  const navigate = useNavigate();

  // Get admin name from localStorage on component mount
  useEffect(() => {
    try {
      const storedName = localStorage.getItem("name");
      if (storedName) {
        setAdminName(JSON.parse(storedName));
      }
    } catch (e) {
      console.log("Error parsing admin name");
    }
  }, []);

  // Admin navigation links
  const navLinks = [
    { name: "Dashboard", path: "/AdminDashboard", icon: "📊" },
    { name: "Users", path: "Users", icon: "👥" },
    { name: "Transactions", path: "/Transactions", icon: "💰" },
    { name: "Add Amount", path: "/AddAmount", icon: "➕" }
  ];
  

  // Handle logout
  const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem("token");
    // localStorage.removeItem("name");
    localStorage.removeItem("type");
    
    // Redirect to login page
    navigate("/login");
    
    // Optional: Show logout message
    console.log("Admin logged out");
  };

  return (
    <nav style={{
      position: "relative",
      zIndex: 50,
      background: "rgba(15, 23, 42, 0.8)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
      padding: "0 24px"
    }}>
      <div style={{
        maxWidth: "1400px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "70px"
      }}>
        {/* Logo and brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
          <Link to="/admin" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "40px",
              height: "40px",
              background: "linear-gradient(135deg, #3b82f6, #9333ea)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)"
            }}>
              <span style={{ fontSize: "24px" }}>⚡</span>
            </div>
            <span style={{
              fontSize: "20px",
              fontWeight: "bold",
              background: "linear-gradient(135deg, #bfdbfe, #e9d5ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              Admin Panel
            </span>
          </Link>

          {/* Admin Nav links */}
          <div style={{ display: "flex", gap: "8px" }}>
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  style={{
                    padding: "8px 16px",
                    color: isActive ? "white" : "rgba(255, 255, 255, 0.6)",
                    textDecoration: "none",
                    fontSize: "15px",
                    fontWeight: 500,
                    borderRadius: "8px",
                    background: isActive ? "rgba(59, 130, 246, 0.2)" : "transparent",
                    transition: "all 0.2s",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.target.style.color = "white";
                      e.target.style.background = "rgba(255, 255, 255, 0.05)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.target.style.color = "rgba(255, 255, 255, 0.6)";
                      e.target.style.background = "transparent";
                    }
                  }}
                >
                  <span>{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right side nav items */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "30px",
              color: "#ef4444",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.2s",
              outline: "none"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)";
              e.currentTarget.style.borderColor = "#ef4444";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
              e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.3)";
            }}
          >
            <span>🚪</span>
            Logout
          </button>
        </div>

        
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
      `}</style>
    </nav>
  );
}

export default AdminNavbar;