import React, { useEffect, useState, useRef, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { authContext } from "../context/authContext";

function SendMoney() {
  const navigate = useNavigate();
  const { auth } = useContext(authContext);
  
  const [formData, setFormData] = useState({
    upiId: "",
    amount: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [listeningField, setListeningField] = useState(null);

  const stepRef = useRef("upi"); // 'upi' or 'amount' or 'submit'
  const recognitionRef = useRef(null);
  const formDataRef = useRef(formData);

  // Keep ref updated
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  // Check if user is authenticated
  useEffect(() => {
    if (!auth) {
      navigate("/login");
    }
  }, [auth, navigate]);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.log("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    const speak = (text, callback) => {
      try {
        recognition.stop();
      } catch (e) {}

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onend = () => {
        if (callback) callback();
        startListening();
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
      if (stepRef.current !== "done" && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (err) {}
      }
    };

    const stopListening = () => {
      try {
        recognitionRef.current?.stop();
      } catch (err) {}
    };

    const formatUpiId = (text) => {
      console.log("Raw speech:", text);
      
      // Remove extra spaces and convert to lowercase
      let cleaned = text.toLowerCase().trim();
      
      // Replace common phrases
      cleaned = cleaned
        .replace(/\s+/g, ' ') // normalize spaces
        .replace(/ at the rate /g, '@')
        .replace(/ at the rate/g, '@')
        .replace(/ at rate /g, '@')
        .replace(/ at /g, '@')
        .replace(/\[dot\]/g, '.')
        .replace(/ dot /g, '.')
        .replace(/ dot$/g, '')
        .replace(/^dot /g, '');
      
      // Handle bank names
      const bankMap = {
        'sbi': 'sbi',
        'state bank of india': 'sbi',
        'hdfc': 'hdfc',
        'hdfc bank': 'hdfc',
        'icici': 'icici',
        'icici bank': 'icici',
        'axis': 'axis',
        'axis bank': 'axis',
        'kotak': 'kotak',
        'kotak bank': 'kotak',
        'yes bank': 'yesbank',
        'yes': 'yesbank',
        'paytm': 'paytm',
        'phone pe': 'ybl',
        'phonepe': 'ybl',
        'google pay': 'ok',
        'googlepay': 'ok',
        'g pay': 'ok',
        'gpay': 'ok'
      };
      
      // First, try to extract username (everything before @ or bank name)
      let username = '';
      let bankHandle = '';
      
      // Check if there's an @ in the text
      if (cleaned.includes('@')) {
        const parts = cleaned.split('@');
        username = parts[0].trim();
        bankHandle = parts[1].trim();
      } else {
        // Look for bank names
        let foundBank = false;
        for (const [key, value] of Object.entries(bankMap)) {
          if (cleaned.includes(key)) {
            const parts = cleaned.split(key);
            username = parts[0].trim();
            bankHandle = value;
            foundBank = true;
            break;
          }
        }
        
        // If no bank found, assume everything before last word is username
        if (!foundBank) {
          const words = cleaned.split(' ');
          if (words.length > 1) {
            username = words.slice(0, -1).join('');
            bankHandle = words[words.length - 1];
          } else {
            username = cleaned;
            bankHandle = 'ok'; // default handle
          }
        }
      }
      
      // Clean username - remove spaces and special characters
      username = username.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '');
      
      // If username is empty, use a default
      if (!username || username.length === 0) {
        username = 'user';
      }
      
      // Map bank handle to standard format
      let finalHandle = bankHandle;
      for (const [key, value] of Object.entries(bankMap)) {
        if (bankHandle.includes(key)) {
          finalHandle = value;
          break;
        }
      }
      
      // Ensure handle has @ prefix
      const formattedUpi = `${username}@${finalHandle}`;
      console.log("Formatted UPI:", formattedUpi);
      
      return formattedUpi;
    };

    recognition.onresult = async (event) => {
      const userSpeech = event.results[0][0].transcript.toLowerCase();
      console.log("You said:", userSpeech);

      // Global commands
      if (userSpeech.includes("restart") || userSpeech.includes("start over")) {
        stepRef.current = "upi";
        setFormData({ upiId: "", amount: "" });
        setError("");
        setSuccess(false);
        setIsListening(false);
        setListeningField(null);
        speak("Send money restarted. Please say the UPI ID.");
        return;
      }

      if (userSpeech.includes("submit") || userSpeech.includes("send") || userSpeech.includes("pay")) {
        if (formDataRef.current.upiId && formDataRef.current.amount) {
          stepRef.current = "submit";
          handleVoiceSubmit();
        } else {
          speak("Please provide both UPI ID and amount first.");
        }
        return;
      }

      if (userSpeech.includes("clear") || userSpeech.includes("reset")) {
        setFormData({ upiId: "", amount: "" });
        setError("");
        speak("Form cleared. Please say the UPI ID.");
        return;
      }

      if (userSpeech.includes("cancel") || userSpeech.includes("go back")) {
        speak("Returning to dashboard.");
        navigate("/");
        return;
      }

      // Handle current step
      switch (stepRef.current) {
        case "upi":
          const formattedUpi = formatUpiId(userSpeech);
          // Check if formatted UPI is valid
          if (!formattedUpi.includes("@") || formattedUpi.split('@')[0].length < 2) {
            speak("I didn't catch that. Please say your UPI ID clearly, for example: abc at sbi");
            return;
          }
          setFormData(prev => ({ ...prev, upiId: formattedUpi }));
          setListeningField(null);
          stepRef.current = "amount";
          speak(`UPI ID ${formattedUpi} received. Now please say the amount to send.`);
          break;

        case "amount":
          // Extract numbers from speech
          const numbers = userSpeech.match(/\d+/g);
          if (!numbers || numbers.length === 0) {
            speak("Please say the amount in numbers like five hundred or one thousand.");
            return;
          }
          const amount = numbers.join('');
          if (parseInt(amount) <= 0) {
            speak("Please enter a valid amount greater than zero.");
            return;
          }
          setFormData(prev => ({ ...prev, amount }));
          setListeningField(null);
          stepRef.current = "submit";
          speak(`Amount ₹${amount} received. Say send or pay to complete the transaction.`);
          break;

        default:
          break;
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setListeningField(null);
    };

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (e) => {
      console.log("Speech recognition error:", e.error);
      setIsListening(false);
      setListeningField(null);
    };

    // Welcome message
    speak("Welcome to send money. Please say the UPI ID of the recipient.");

    return () => {
      try {
        recognition.stop();
        window.speechSynthesis.cancel();
      } catch (e) {}
    };
  }, [navigate]);

  const handleVoiceSubmit = async () => {
    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await axios.post(
        "http://localhost:3000/payment/create",
        {
          upiId: formDataRef.current.upiId,
          Amount: parseFloat(formDataRef.current.amount),
          userId: auth
        }
      );

      console.log("Payment successful:", response.data);
      setSuccess(true);
      stepRef.current = "done";
      
      // Speak success
      const utterance = new SpeechSynthesisUtterance(`Payment of ₹${formDataRef.current.amount} sent successfully!`);
      window.speechSynthesis.speak(utterance);
      
      // Clear form after success
      setTimeout(() => {
        setFormData({ upiId: "", amount: "" });
        stepRef.current = "upi";
        setSuccess(false);
      }, 3000);
      
    } catch (error) {
      console.error("Payment error:", error);
      let errorMessage = "Payment failed. ";
      if (error.response) {
        errorMessage += error.response.data.message || "Please try again.";
      } else if (error.request) {
        errorMessage += "Network error. Please check your connection.";
      } else {
        errorMessage += "An error occurred. Please try again.";
      }
      
      setError(errorMessage);
      
      // Speak error and return to upi
      const utterance = new SpeechSynthesisUtterance(errorMessage + " Please try again.");
      utterance.onend = () => {
        stepRef.current = "upi";
        setFormData({ upiId: "", amount: "" });
      };
      window.speechSynthesis.speak(utterance);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    // Basic validation
    if (!formData.upiId || !formData.amount) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (!formData.upiId.includes("@")) {
      setError("Please enter a valid UPI ID (should contain @)");
      setIsLoading(false);
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      setError("Please enter a valid amount greater than zero");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:3000/payment/create/${auth}`,
        {
          upiId: formData.upiId,
          Amount: parseFloat(formData.amount),
         
        }
      );

      console.log("Payment successful:", response.data);
      setSuccess(true);
      stepRef.current = "done";
      
      // Speak success
      const utterance = new SpeechSynthesisUtterance(`Payment of ₹${formData.amount} sent successfully!`);
      window.speechSynthesis.speak(utterance);
      
      // Clear form after success
      setTimeout(() => {
        setFormData({ upiId: "", amount: "" });
        stepRef.current = "upi";
        setSuccess(false);
      }, 3000);
      
    } catch (error) {
      console.error("Payment error:", error);
      if (error.response) {
        setError(error.response.data.message || "Payment failed");
      } else if (error.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("An error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const startVoiceInput = (field) => {
    setListeningField(field);
    stepRef.current = field;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    // Start recognition
    try {
      recognitionRef.current?.start();
    } catch (err) {}
    
    // Speak prompt
    const prompt = field === "upi" 
      ? "Please say the UPI ID" 
      : "Please say the amount to send";
    
    const utterance = new SpeechSynthesisUtterance(prompt);
    window.speechSynthesis.speak(utterance);
  };

  const stopVoiceInput = () => {
    try {
      recognitionRef.current?.stop();
    } catch (err) {}
    setListeningField(null);
    setIsListening(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2e1065 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
      position: "relative",
      overflow: "hidden",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      {/* Animated background elements */}
      <div style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none"
      }}>
        <div style={{
          position: "absolute",
          top: "80px",
          left: "40px",
          width: "288px",
          height: "288px",
          background: "rgba(168, 85, 247, 0.1)",
          borderRadius: "50%",
          filter: "blur(64px)",
          animation: "pulse 3s infinite"
        }} />
        <div style={{
          position: "absolute",
          bottom: "80px",
          right: "40px",
          width: "320px",
          height: "320px",
          background: "rgba(16, 185, 129, 0.1)",
          borderRadius: "50%",
          filter: "blur(64px)",
          animation: "pulse 3s infinite",
          animationDelay: "1s"
        }} />
      </div>

      {/* Send Money Card */}
      <div style={{
        position: "relative",
        width: "100%",
        maxWidth: "448px",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "32px",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)",
        overflow: "hidden"
      }}>
        {/* Header with voice status */}
        <div style={{
          background: "linear-gradient(90deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.2))",
          padding: "32px 32px 24px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          textAlign: "center"
        }}>
          {/* Voice indicator */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginBottom: "16px"
          }}>
            <div style={{
              position: "relative",
              width: "48px",
              height: "48px"
            }}>
              <div style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                background: isListening ? "rgba(16, 185, 129, 0.3)" : "transparent",
                animation: isListening ? "ping 1.5s infinite" : "none"
              }} />
              <div style={{
                position: "relative",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: isListening 
                  ? "linear-gradient(135deg, #10b981, #059669)" 
                  : "rgba(255, 255, 255, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                border: "2px solid rgba(255, 255, 255, 0.2)"
              }}
              onClick={() => {
                if (isListening) {
                  stopVoiceInput();
                } else {
                  startVoiceInput(stepRef.current);
                }
              }}
              >
                <span style={{ fontSize: "24px" }}>
                  {isListening ? "🎤" : "💰"}
                </span>
              </div>
            </div>
            {isListening && (
              <div style={{
                display: "flex",
                gap: "4px",
                alignItems: "center"
              }}>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: "4px",
                      height: `${16 + Math.sin(i + Date.now() * 0.01) * 8}px`,
                      background: "#10b981",
                      borderRadius: "2px",
                      animation: "wave 0.5s infinite",
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <h1 style={{
            fontSize: "28px",
            fontWeight: "bold",
            background: "linear-gradient(135deg, #a7f3d0, #6ee7b7)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: "0 0 8px 0"
          }}>
            Send Money
          </h1>
          <p style={{
            color: "rgba(255, 255, 255, 0.6)",
            fontSize: "14px",
            margin: 0
          }}>
            {isListening 
              ? `Listening for ${listeningField === 'upi' ? 'UPI ID' : listeningField || 'command'}...` 
              : "Click mic and speak or type below"}
          </p>
        </div>

        {/* Form */}
        <div style={{ padding: "32px" }}>
          <form onSubmit={handleSubmit}>
            {/* Back button */}
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                background: "none",
                border: "none",
                color: "rgba(255, 255, 255, 0.6)",
                fontSize: "14px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginBottom: "20px",
                padding: 0
              }}
            >
              ← Back to Dashboard
            </button>

            {/* UPI ID Field with Voice */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block",
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px"
              }}>
                UPI ID
              </label>
              <div style={{
                position: "relative",
                display: "flex",
                alignItems: "center"
              }}>
                <span style={{
                  position: "absolute",
                  left: "12px",
                  fontSize: "18px",
                  color: "rgba(255, 255, 255, 0.5)"
                }}>
                  📱
                </span>
                <input
                  type="text"
                  name="upiId"
                  value={formData.upiId}
                  onChange={handleInputChange}
                  placeholder="e.g., username@okhdfcbank"
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 44px",
                    background: listeningField === "upi" 
                      ? "rgba(16, 185, 129, 0.15)" 
                      : "rgba(255, 255, 255, 0.05)",
                    border: `1px solid ${
                      listeningField === "upi" 
                        ? '#10b981' 
                        : error && !formData.upiId 
                          ? 'rgba(239, 68, 68, 0.5)' 
                          : 'rgba(255, 255, 255, 0.1)'
                    }`,
                    borderRadius: "12px",
                    color: "white",
                    fontSize: "16px",
                    outline: "none",
                    transition: "all 0.2s"
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#10b981";
                    e.target.style.background = "rgba(16, 185, 129, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = error && !formData.upiId 
                      ? 'rgba(239, 68, 68, 0.5)' 
                      : 'rgba(255, 255, 255, 0.1)';
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput("upi")}
                  style={{
                    position: "absolute",
                    right: "12px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: listeningField === "upi" ? "#10b981" : "rgba(255, 255, 255, 0.5)",
                    fontSize: "20px"
                  }}
                >
                  🎤
                </button>
              </div>
              <p style={{ color: "rgba(255, 255, 255, 0.4)", fontSize: "12px", marginTop: "4px" }}>
                Example: "abc at sbi" → abc@sbi
              </p>
            </div>

            {/* Amount Field with Voice */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px"
              }}>
                Amount (₹)
              </label>
              <div style={{
                position: "relative",
                display: "flex",
                alignItems: "center"
              }}>
                <span style={{
                  position: "absolute",
                  left: "12px",
                  fontSize: "18px",
                  color: "rgba(255, 255, 255, 0.5)"
                }}>
                  💰
                </span>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  min="1"
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 44px",
                    background: listeningField === "amount" 
                      ? "rgba(16, 185, 129, 0.15)" 
                      : "rgba(255, 255, 255, 0.05)",
                    border: `1px solid ${
                      listeningField === "amount" 
                        ? '#10b981' 
                        : error && !formData.amount 
                          ? 'rgba(239, 68, 68, 0.5)' 
                          : 'rgba(255, 255, 255, 0.1)'
                    }`,
                    borderRadius: "12px",
                    color: "white",
                    fontSize: "16px",
                    outline: "none",
                    transition: "all 0.2s"
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#10b981";
                    e.target.style.background = "rgba(16, 185, 129, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = error && !formData.amount 
                      ? 'rgba(239, 68, 68, 0.5)' 
                      : 'rgba(255, 255, 255, 0.1)';
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput("amount")}
                  style={{
                    position: "absolute",
                    right: "12px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: listeningField === "amount" ? "#10b981" : "rgba(255, 255, 255, 0.5)",
                    fontSize: "20px"
                  }}
                >
                  🎤
                </button>
              </div>
            </div>

            {/* Voice Commands Hint */}
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "20px",
              padding: "12px",
              background: "rgba(255, 255, 255, 0.03)",
              borderRadius: "10px",
              border: "1px solid rgba(255, 255, 255, 0.05)"
            }}>
              <span style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "12px", width: "100%", marginBottom: "4px" }}>
                Voice commands:
              </span>
              {["restart", "send", "clear", "cancel"].map((cmd) => (
                <span key={cmd} style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  color: "#6ee7b7",
                  border: "1px solid rgba(16, 185, 129, 0.3)"
                }}>
                  say "{cmd}"
                </span>
              ))}
            </div>

            {/* UPI Format Examples */}
            <div style={{
              marginBottom: "20px",
              padding: "12px",
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "rgba(255, 255, 255, 0.5)"
            }}>
              <div style={{ marginBottom: "4px" }}>📱 Try saying:</div>
              <div>"john at sbi" → john@sbi</div>
              <div>"abc at hdfc bank" → abc@hdfc</div>
              <div>"user at ok paytm" → user@paytm</div>
            </div>

            {/* Error Message */}
            {error && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "10px",
                padding: "12px",
                marginBottom: "20px"
              }}>
                <span style={{ fontSize: "18px", color: "#ef4444" }}>⚠️</span>
                <span style={{ color: "#ef4444", fontSize: "14px" }}>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                borderRadius: "10px",
                padding: "12px",
                marginBottom: "20px"
              }}>
                <span style={{ fontSize: "18px", color: "#10b981" }}>✅</span>
                <span style={{ color: "#10b981", fontSize: "14px" }}>
                  ₹{formData.amount} sent successfully to {formData.upiId}!
                </span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || success}
              style={{
                width: "100%",
                padding: "16px",
                background: isLoading || success 
                  ? "linear-gradient(135deg, #4b5563, #6b7280)" 
                  : "linear-gradient(135deg, #10b981, #059669)",
                border: "none",
                borderRadius: "12px",
                color: "white",
                fontSize: "16px",
                fontWeight: 600,
                cursor: isLoading || success ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.2s",
                opacity: isLoading || success ? 0.7 : 1,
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
                  Sending...
                </>
              ) : success ? (
                <>
                  <span>✓</span>
                  Sent!
                </>
              ) : (
                <>
                  <span>💸</span>
                  Send Money
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Add keyframe animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ping {
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes wave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.5); }
        }
      `}</style>
    </div>
  );
}

export default SendMoney;