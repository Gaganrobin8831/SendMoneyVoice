import React, { useState, useEffect } from "react";
import axios from 'axios'

function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/user/all");
      setUsers(response.data);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching users:", error);
      setIsLoading(false);
    }
  };

  const handleAddBalance = (user) => {
    window.location.href = `/AddAmount?userId=${user._id}`;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2e1065 100%)",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      position: "relative",
      overflow: "hidden",
      padding: "32px 24px"
    }}>
      {/* Animated background */}
      <div style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none"
      }}>
        <div style={{
          position: "absolute",
          top: "100px",
          right: "100px",
          width: "400px",
          height: "400px",
          background: "rgba(139, 92, 246, 0.15)",
          borderRadius: "50%",
          filter: "blur(80px)",
          animation: "pulse 4s infinite"
        }} />
        <div style={{
          position: "absolute",
          bottom: "100px",
          left: "100px",
          width: "500px",
          height: "500px",
          background: "rgba(59, 130, 246, 0.15)",
          borderRadius: "50%",
          filter: "blur(80px)",
          animation: "pulse 4s infinite",
          animationDelay: "2s"
        }} />
      </div>

      {/* Main content */}
      <div style={{
        position: "relative",
        zIndex: 10,
        maxWidth: "1400px",
        margin: "0 auto"
      }}>
        {/* Header */}
        <div style={{
          marginBottom: "32px"
        }}>
          <h1 style={{
            fontSize: "32px",
            fontWeight: "bold",
            color: "white",
            margin: "0 0 8px 0",
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            <span style={{ fontSize: "40px" }}>👥</span>
            User Management
          </h1>
          <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "16px", margin: 0 }}>
            View and manage all registered users
          </p>
        </div>

        {/* Users Table */}
        <div style={{
          background: "rgba(255, 255, 255, 0.03)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.05)",
          borderRadius: "20px",
          overflow: "hidden"
        }}>
          {isLoading ? (
            <div style={{ padding: "48px", textAlign: "center" }}>
              <div style={{
                display: "inline-block",
                width: "40px",
                height: "40px",
                border: "3px solid rgba(255,255,255,0.1)",
                borderTopColor: "#3b82f6",
                borderRadius: "50%",
                animation: "spin 1s linear infinite"
              }} />
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
                }}>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>User</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Contact</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Balance</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Joined</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    style={{
                      borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                      transition: "background 0.2s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{
                          width: "40px",
                          height: "40px",
                          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}>
                          <span style={{ fontSize: "18px", color: "white" }}>👤</span>
                        </div>
                        <div>
                          <div style={{ color: "white", fontSize: "16px", fontWeight: 500 }}>{user.name}</div>
                          <div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px" }}>ID: {user._id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ color: "white", fontSize: "14px" }}>{user.email}</div>
                      <div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px" }}>{user.phone}</div>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ color: "#10b981", fontSize: "18px", fontWeight: "bold" }}>
                        ₹{user.Amount?.toLocaleString() || '0'}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px" }}>
                      {user.createdAt.toLocaleString() || 'N/A'}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => handleAddBalance(user)}
                          style={{
                            padding: "6px 12px",
                            background: "rgba(16, 185, 129, 0.1)",
                            border: "1px solid rgba(16, 185, 129, 0.3)",
                            borderRadius: "6px",
                            color: "#10b981",
                            fontSize: "12px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px"
                          }}
                        >
                          <span>💰</span>
                          Add
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!isLoading && users.length === 0 && (
            <div style={{ padding: "48px", textAlign: "center", color: "rgba(255, 255, 255, 0.5)" }}>
              No users found
            </div>
          )}
        </div>

        {/* Summary */}
        <div style={{
          marginTop: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "rgba(255, 255, 255, 0.6)",
          fontSize: "14px"
        }}>
          <span>Total Users: {users.length}</span>
          <span>
            Total Balance: ₹{users.reduce((sum, user) => sum + (user.balance || 0), 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Users;