import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom"; // Import Link and useLocation
import { authContext } from "../../context/authContext";
import { useContext } from "react";

function Navbar({ userName = "name", notificationCount = 3 }) {
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const location = useLocation(); // Get current location for active link
  const {setAuth,setType,auth} = useContext(authContext) 

  // Updated navLinks with your actual routes
  const navLinks = auth ?[
    { name: "Dashboard", path: "/" },
  
  ]:[
    { name: "Dashboard", path: "/" },
  { name: "Register", path: "/reg" },
    { name: "Login", path: "/login" }
  ];





    const handleLogout = () => {
    // Clear user data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("type");
    // localStorage.removeItem("email");
    setAuth(null)
    setType(null)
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
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px" }}>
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
              <span style={{ fontSize: "24px" }}>🎤</span>
            </div>
            <span style={{
              fontSize: "20px",
              fontWeight: "bold",
              background: "linear-gradient(135deg, #bfdbfe, #e9d5ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              VoiceAssist
            </span>
          </Link>

          {/* Nav links - using React Router Link with your actual routes */}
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
                    cursor: "pointer"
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
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right side nav items */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {/* Voice indicator */}
          <div 
            onClick={() => setIsVoiceActive(!isVoiceActive)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 255, 255, 0.05)",
              padding: "6px 12px",
              borderRadius: "30px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(59, 130, 246, 0.15)";
              e.currentTarget.style.borderColor = "#3b82f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            }}
          >
            <span style={{
              width: "8px",
              height: "8px",
              background: isVoiceActive ? "#10b981" : "#6b7280",
              borderRadius: "50%",
              animation: isVoiceActive ? "pulse 2s infinite" : "none"
            }} />
            <span style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "14px" }}>
              {isVoiceActive ? "Voice Active" : "Voice Off"}
            </span>
          </div>

          {/* Notifications - Link to notifications page (you can add this route later) */}
          <Link to="/notifications" style={{ position: "relative", cursor: "pointer", textDecoration: "none" }}>
            <span style={{ fontSize: "20px", color: "rgba(255, 255, 255, 0.8)" }}>🔔</span>
            {notificationCount > 0 && (
              <span style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                background: "#ef4444",
                color: "white",
                fontSize: "10px",
                padding: "2px 5px",
                borderRadius: "10px",
                minWidth: "16px",
                textAlign: "center"
              }}>
                {notificationCount}
              </span>
            )}
          </Link>

          {/* User profile - Link to profile page (you can add this route later) */}
          <Link 
            to="/profile" 
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "4px 4px 4px 12px",
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "30px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              cursor: "pointer",
              transition: "all 0.2s",
              textDecoration: "none"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(59, 130, 246, 0.15)";
              e.currentTarget.style.borderColor = "#3b82f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
            }}
          >
            <span style={{ color: "white", fontSize: "14px" }}>{JSON.parse(localStorage.getItem("name"))}</span>
            <div style={{
              width: "36px",
              height: "36px",
              background: "linear-gradient(135deg, #3b82f6, #9333ea)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span style={{ fontSize: "18px", color: "white" }}>👤</span>
            </div>
          </Link>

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

export default Navbar;