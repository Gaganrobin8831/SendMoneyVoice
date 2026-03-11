import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTransactions: 0,
    totalAmount: 0,
    pendingRequests: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  // Mock data fetch - replace with actual API calls
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Replace with your actual API calls
      // const response = await axios.get("/api/admin/dashboard");
      
      // Mock data
      setTimeout(() => {
        setStats({
          totalUsers: 2543,
          activeUsers: 1892,
          totalTransactions: 8432,
          totalAmount: 1250000,
          pendingRequests: 12
        });

        setRecentActivity([
          { id: 1, user: "John Doe", action: "Added ₹5000", time: "2 min ago", status: "success" },
          { id: 2, user: "Sarah Smith", action: "New registration", time: "15 min ago", status: "success" },
          { id: 3, user: "Mike Johnson", action: "Withdrawal request", time: "32 min ago", status: "pending" },
          { id: 4, user: "Emily Brown", action: "Updated profile", time: "1 hour ago", status: "success" },
          { id: 5, user: "David Wilson", action: "Added ₹10000", time: "2 hours ago", status: "success" },
        ]);
        
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setIsLoading(false);
    }
  };

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: "👥", color: "#3b82f6", change: "+12%" },
    { label: "Active Users", value: stats.activeUsers, icon: "✅", color: "#10b981", change: "+8%" },
    { label: "Transactions", value: stats.totalTransactions, icon: "💰", color: "#8b5cf6", change: "+23%" },
    { label: "Total Amount", value: `₹${stats.totalAmount.toLocaleString()}`, icon: "💵", color: "#f59e0b", change: "+15%" },
  ];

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
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "32px"
        }}>
          <div>
            <h1 style={{
              fontSize: "32px",
              fontWeight: "bold",
              color: "white",
              margin: "0 0 8px 0",
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}>
              <span style={{ fontSize: "40px" }}>📊</span>
              Admin Dashboard
            </h1>
            <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "16px", margin: 0 }}>
              Welcome back, Admin! Here's what's happening today.
            </p>
          </div>
          <button
            onClick={fetchDashboardData}
            style={{
              padding: "10px 20px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "10px",
              color: "white",
              fontSize: "14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <span>🔄</span>
            Refresh
          </button>
        </div>

        

        {/* Quick Actions and Recent Activity */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.5fr",
          gap: "20px"
        }}>
          {/* Quick Actions */}
          <div style={{
            background: "rgba(255, 255, 255, 0.03)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            borderRadius: "20px",
            padding: "24px"
          }}>
            <h3 style={{ color: "white", fontSize: "18px", margin: "0 0 20px 0" }}>
              Quick Actions
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { name: "Add Amount", icon: "💰", path: "/admin/add-amount", color: "#10b981" },
                { name: "View Users", icon: "👥", path: "/admin/users", color: "#3b82f6" },
                { name: "Transactions", icon: "📊", path: "/admin/transactions", color: "#8b5cf6" },
                { name: "Pending Requests", icon: "⏳", path: "/admin/transactions?filter=pending", color: "#f59e0b" },
              ].map((action, index) => (
                <Link
                  key={index}
                  to={action.path}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px",
                    textDecoration: "none",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `rgba(${action.color === "#10b981" ? "16, 185, 129" : action.color === "#3b82f6" ? "59, 130, 246" : action.color === "#8b5cf6" ? "139, 92, 246" : "245, 158, 11"}, 0.15)`;
                    e.currentTarget.style.borderColor = action.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                    e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                  }}
                >
                  <span style={{ fontSize: "24px" }}>{action.icon}</span>
                  <span style={{ color: "white", fontSize: "16px", flex: 1 }}>{action.name}</span>
                  <span style={{ color: "rgba(255, 255, 255, 0.4)" }}>→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div style={{
            background: "rgba(255, 255, 255, 0.03)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            borderRadius: "20px",
            padding: "24px"
          }}>
            <h3 style={{ color: "white", fontSize: "18px", margin: "0 0 20px 0" }}>
              Recent Activity
            </h3>
            {isLoading ? (
              <div>Loading...</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "8px",
                      borderRadius: "10px",
                      transition: "background 0.2s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{
                      width: "36px",
                      height: "36px",
                      background: item.status === "success" ? "rgba(16, 185, 129, 0.1)" : 
                                 item.status === "pending" ? "rgba(245, 158, 11, 0.1)" : 
                                 "rgba(239, 68, 68, 0.1)",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "18px"
                    }}>
                      {item.status === "success" ? "✓" : item.status === "pending" ? "⏳" : "⚠️"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ color: "white", fontSize: "14px", fontWeight: 500 }}>{item.user}</span>
                        <span style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "12px" }}>{item.time}</span>
                      </div>
                      <div style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "13px" }}>
                        {item.action}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default AdminDashboard;