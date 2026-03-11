import React, { useState, useEffect } from "react";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
 
  // Mock data fetch - replace with actual API calls
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      // Replace with your actual API call
      const response = await axios.get("http://localhost:3000/payment/all");
      
      // Mock data
      setTimeout(() => {
        setTransactions(response.data);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "completed": return "#10b981";
      case "pending": return "#f59e0b";
      case "failed": return "#ef4444";
      default: return "#6b7280";
    }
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
            <span style={{ fontSize: "40px" }}>💰</span>
            Transaction History
          </h1>
          <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "16px", margin: 0 }}>
            View and manage all financial transactions
          </p>
        </div>

        {/* Summary Cards */}
       

      

        {/* Transactions Table */}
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
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Transaction ID</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Upi Id</th>
                  {/* <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Type</th> */}
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Amount</th>
                 
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Date</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", color: "rgba(255, 255, 255, 0.8)", fontSize: "14px", fontWeight: 600 }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    style={{
                      borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                      transition: "background 0.2s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "16px 20px", color: "rgba(255, 255, 255, 0.9)", fontSize: "14px", fontWeight: 500 }}>
                      {tx._id}
                    </td>
                    <td style={{ padding: "16px 20px", color: "white", fontSize: "14px" }}>
                      {tx.upiId}
                    </td>
                    {/* <td style={{ padding: "16px 20px" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span>{getTypeIcon(tx.type)}</span>
                        <span style={{ color: "white", fontSize: "14px", textTransform: "capitalize" }}>{tx.type}</span>
                      </span>
                    </td> */}
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{
                        color: tx.type === "deposit" || tx.type === "bonus" || tx.type === "refund" ? "#10b981" : "#ef4444",
                        fontSize: "16px",
                        fontWeight: "bold"
                      }}>
                        {tx.type === "deposit" || tx.type === "bonus" || tx.type === "refund" ? "+" : "-"}₹{tx.amount}
                      </span>
                    </td>
                  
                    <td style={{ padding: "16px 20px", color: "rgba(255, 255, 255, 0.6)", fontSize: "14px" }}>
                      {tx.date}
                    </td>
                    <td style={{ padding: "16px 20px", color: "white", fontSize: "14px", fontWeight: 500 }}>
                      ₹{tx.balance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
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

export default Transactions;