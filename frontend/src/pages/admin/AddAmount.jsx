import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from 'axios';

function AddAmount() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    userId: "",
    amount: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [searchResult, setSearchResult] = useState(null);

  // Check for userId in URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const userId = params.get("userId");
    if (userId) {
      setFormData(prev => ({ ...prev, userId }));
      searchUserById(userId);
    }
  }, [location]);

  const searchUserById = async (userId) => {
    setIsLoading(true);
    try {
      // Replace with your actual API endpoint to get user by ID
      const response = await axios.get(`http://localhost:3000/user/${userId}`);
      const user = response.data;
      
      setSearchResult({
        id: user._id,
        name: user.name,
        balance: user.balance || 0
      });
      setError("");
    } catch (error) {
      console.error("Error fetching user:", error);
      setSearchResult(null);
      setError("User not found");
    } finally {
      setIsLoading(false);
    }
  };

  const searchUser = async () => {
    if (!formData.userId) {
      setError("Please enter User ID");
      return;
    }

    setIsLoading(true);
    setError("");
    
    try {
      // Replace with your actual API endpoint to get user by ID
      const response = await axios.get(`http://localhost:3000/user/${formData.userId}`);
      const user = response.data;
      
      setSearchResult({
        id: user._id,
        name: user.name,
        balance: user.balance || 0
      });
      setError("");
    } catch (error) {
      console.error("Error fetching user:", error);
      setSearchResult(null);
      setError("User not found. Please check the ID.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError("");
    
    if (name === "userId") {
      setSearchResult(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!searchResult) {
      setError("Please search and select a user first");
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      // Replace with your actual API endpoint to add amount
      const response = await axios.put(`http://localhost:3000/user/update/${searchResult.id}`, {
        
        Amount: parseFloat(formData.amount)
      });
      
      console.log("Amount added successfully:", response.data);
      setSuccess(true);
      
      // Update the balance in search result
      setSearchResult(prev => ({
        ...prev,
        balance: prev.balance + parseFloat(formData.amount)
      }));
      
      // Clear form after success
      setTimeout(() => {
        setFormData({
          userId: "",
          amount: ""
        });
        setSearchResult(null);
        setSuccess(false);
      }, 3000);
      
    } catch (err) {
      console.error("Error adding amount:", err);
      setError(err.response?.data?.message || "Failed to add amount. Please try again.");
    } finally {
      setIsLoading(false);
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
        maxWidth: "800px",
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
            Add Amount to User
          </h1>
          <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "16px", margin: 0 }}>
            Add funds to user accounts securely
          </p>
        </div>

        {/* Main form card */}
        <div style={{
          background: "rgba(255, 255, 255, 0.03)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.05)",
          borderRadius: "24px",
          padding: "32px"
        }}>
          {/* Success message */}
          {success && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "24px"
            }}>
              <span style={{ fontSize: "24px", color: "#22c55e" }}>✅</span>
              <div>
                <h4 style={{ color: "#22c55e", margin: "0 0 4px 0", fontSize: "16px" }}>
                  Amount Added Successfully!
                </h4>
                <p style={{ color: "rgba(255, 255, 255, 0.8)", margin: 0, fontSize: "14px" }}>
                  ₹{formData.amount} has been added to {searchResult?.name}'s account
                </p>
                <p style={{ color: "rgba(255, 255, 255, 0.6)", margin: "4px 0 0 0", fontSize: "12px" }}>
                  New Balance: ₹{searchResult?.balance}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* User ID Section */}
            <div style={{
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px",
              border: "1px solid rgba(255, 255, 255, 0.05)"
            }}>
              <h3 style={{
                color: "white",
                fontSize: "18px",
                margin: "0 0 20px 0",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                <span>🔍</span>
                User ID
              </h3>

              <div style={{
                display: "flex",
                gap: "16px",
                alignItems: "flex-end"
              }}>
                <div style={{ flex: 1 }}>
                  <label style={{
                    display: "block",
                    color: "rgba(255, 255, 255, 0.8)",
                    fontSize: "14px",
                    fontWeight: 500,
                    marginBottom: "8px"
                  }}>
                    Enter User ID *
                  </label>
                  <input
                    type="text"
                    name="userId"
                    value={formData.userId}
                    onChange={handleInputChange}
                    placeholder="Enter user ID"
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "10px",
                      color: "white",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={searchUser}
                  disabled={isLoading}
                  style={{
                    padding: "12px 24px",
                    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                    border: "none",
                    borderRadius: "10px",
                    color: "white",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: isLoading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    opacity: isLoading ? 0.7 : 1,
                    height: "45px"
                  }}
                >
                  {isLoading ? (
                    <>
                      <span style={{
                        display: "inline-block",
                        width: "16px",
                        height: "16px",
                        border: "2px solid white",
                        borderTopColor: "transparent",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite"
                      }} />
                      Searching...
                    </>
                  ) : (
                    <>
                      <span>🔍</span>
                      Search
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* User Details */}
            {searchResult && (
              <div style={{
                background: "rgba(34, 197, 94, 0.05)",
                borderRadius: "16px",
                padding: "20px",
                marginBottom: "24px",
                border: "1px solid rgba(34, 197, 94, 0.2)"
              }}>
                <h4 style={{
                  color: "#22c55e",
                  fontSize: "16px",
                  margin: "0 0 16px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}>
                  <span>✅</span>
                  User Found
                </h4>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "16px"
                }}>
                  <div>
                    <div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px", marginBottom: "4px" }}>User ID</div>
                    <div style={{ color: "white", fontSize: "16px", fontWeight: 500 }}>{searchResult.id}</div>
                  </div>
                  <div>
                    <div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px", marginBottom: "4px" }}>Name</div>
                    <div style={{ color: "white", fontSize: "16px", fontWeight: 500 }}>{searchResult.name}</div>
                  </div>
                  <div>
                    <div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px", marginBottom: "4px" }}>Current Balance</div>
                    <div style={{ color: "#22c55e", fontSize: "18px", fontWeight: "bold" }}>₹{searchResult.balance}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Amount Field */}
            <div style={{
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px",
              border: "1px solid rgba(255, 255, 255, 0.05)"
            }}>
              <h3 style={{
                color: "white",
                fontSize: "18px",
                margin: "0 0 20px 0",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                <span>💵</span>
                Amount
              </h3>

              <div>
                <label style={{
                  display: "block",
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "14px",
                  fontWeight: 500,
                  marginBottom: "8px"
                }}>
                  Enter Amount (₹) *
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  min="1"
                  step="1"
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "10px",
                    color: "white",
                    fontSize: "16px",
                    outline: "none"
                  }}
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "10px",
                padding: "12px 16px",
                marginBottom: "20px"
              }}>
                <span style={{ fontSize: "18px", color: "#ef4444" }}>⚠️</span>
                <span style={{ color: "#ef4444", fontSize: "14px" }}>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{
              display: "flex",
              gap: "16px",
              justifyContent: "flex-end"
            }}>
              <button
                type="button"
                onClick={() => navigate("/admin")}
                style={{
                  padding: "14px 28px",
                  background: "transparent",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "16px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(255, 255, 255, 0.05)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !searchResult}
                style={{
                  padding: "14px 28px",
                  background: !searchResult 
                    ? "linear-gradient(135deg, #4b5563, #6b7280)" 
                    : "linear-gradient(135deg, #10b981, #059669)",
                  border: "none",
                  borderRadius: "12px",
                  color: "white",
                  fontSize: "16px",
                  fontWeight: 600,
                  cursor: !searchResult ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  opacity: isLoading ? 0.7 : 1,
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)"
                }}
              >
                {isLoading ? (
                  <>
                    <span style={{
                      display: "inline-block",
                      width: "20px",
                      height: "20px",
                      border: "2px solid white",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite"
                    }} />
                    Processing...
                  </>
                ) : (
                  <>
                    <span>💰</span>
                    Add Amount
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default AddAmount;