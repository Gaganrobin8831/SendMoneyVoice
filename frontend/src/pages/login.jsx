import React, { useEffect, useState, useRef, useContext } from "react";
import axios from "axios";
import { authContext } from "../context/authContext";

function TestLogin() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [listeningField, setListeningField] = useState(null);

  const stepRef = useRef("email"); // 'email' or 'password' or 'submit'
  const recognitionRef = useRef(null);
  const formDataRef = useRef(formData);

  // Keep ref updated
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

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

    const formatEmail = (text) => {
      return text
        .replace(/ at /g, "@")
        .replace(/ dot /g, ".")
        .replace(/ underscore /g, "_")
        .replace(/\s+/g, "");
    };

    recognition.onresult = async (event) => {
      const userSpeech = event.results[0][0].transcript.toLowerCase();
      console.log("You said:", userSpeech);

      // Global commands
      if (userSpeech.includes("restart") || userSpeech.includes("start over")) {
        stepRef.current = "email";
        setFormData({ email: "", password: "" });
        setError("");
        setSuccess(false);
        setIsListening(false);
        setListeningField(null);
        speak("Login restarted. Please say your email address.");
        return;
      }

      if (userSpeech.includes("submit") || userSpeech.includes("login") || userSpeech.includes("sign in")) {
        if (formDataRef.current.email && formDataRef.current.password) {
          stepRef.current = "submit";
          handleVoiceSubmit();
        } else {
          speak("Please provide both email and password first.");
        }
        return;
      }

      if (userSpeech.includes("clear") || userSpeech.includes("reset")) {
        setFormData({ email: "", password: "" });
        setError("");
        speak("Form cleared. Please say your email address.");
        return;
      }

      // Handle current step
      switch (stepRef.current) {
        case "email":
          const formattedEmail = formatEmail(userSpeech);
          if (!formattedEmail.includes("@") || !formattedEmail.includes(".")) {
            speak("Invalid email format. Please say your email like name at gmail dot com");
            return;
          }
          setFormData(prev => ({ ...prev, email: formattedEmail }));
          setListeningField(null);
          stepRef.current = "password";
          speak("Email received. Now please say your password.");
          break;

        case "password":
          if (userSpeech.length < 3) {
            speak("Password too short. Please say your password again.");
            return;
          }
          setFormData(prev => ({ ...prev, password: userSpeech.trim() }));
          setListeningField(null);
          stepRef.current = "submit";
          speak("Password received. Say login or submit to complete, or provide email again by saying restart.");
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
    speak("Welcome to voice login. Please say your email address.");

    return () => {
      try {
        recognition.stop();
        window.speechSynthesis.cancel();
      } catch (e) {}
    };
  }, []);

  const {setAuth , setType} = useContext(authContext)
  const handleVoiceSubmit = async () => {
    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await axios.post(
        "http://localhost:3000/user/login",
        {
          email: formDataRef.current.email,
          password: formDataRef.current.password,
        }
      );

      console.log("Login successful:", response.data);
      setSuccess(true);
      stepRef.current = "done";
      
    
        localStorage.setItem("authToken", JSON.stringify(response.data.data._id));
         localStorage.setItem("name", JSON.stringify(response.data.data.name));
        setAuth(response.data.data._id)
        setType(response.data.data.userType)
      
      // Speak success
      const utterance = new SpeechSynthesisUtterance("Login successful! Welcome back.");
      window.speechSynthesis.speak(utterance);
      
      // You can redirect here
      // setTimeout(() => { window.location.href = "/dashboard"; }, 2000);
      
    } catch (error) {
      console.error("Login error:", error);
      let errorMessage = "Login failed. ";
      if (error.response) {
        errorMessage += error.response.data.message || "Invalid email or password.";
      } else if (error.request) {
        errorMessage += "Network error. Please check your connection.";
      } else {
        errorMessage += "An error occurred. Please try again.";
      }
      
      setError(errorMessage);
      
      // Speak error and return to email
      const utterance = new SpeechSynthesisUtterance(errorMessage + " Please try again.");
      utterance.onend = () => {
        stepRef.current = "email";
        setFormData({ email: "", password: "" });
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
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (!formData.email.includes("@") || !formData.email.includes(".")) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:3000/user/login",
        {
          email: formData.email,
          password: formData.password,
        }
      );

      console.log("Login successful:", response.data.data);
      setSuccess(true);
      stepRef.current = "done";
      
    
        localStorage.setItem("token", JSON.stringify(response.data.data._id));
         localStorage.setItem("type", JSON.stringify(response.data.data.userType));
      setAuth(response.data.data._id)
        setType(response.data.data.userType)
      
      // Speak success
      const utterance = new SpeechSynthesisUtterance("Login successful! Welcome back.");
      window.speechSynthesis.speak(utterance);
      
    } catch (error) {
      console.error("Login error:", error);
      if (error.response) {
        setError(error.response.data.message || "Invalid email or password");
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
    const prompt = field === "email" 
      ? "Please say your email address" 
      : "Please say your password";
    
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
      background: "linear-gradient(135deg, #1e1b4b 0%, #2e1065 50%, #020617 100%)",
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
          background: "rgba(59, 130, 246, 0.1)",
          borderRadius: "50%",
          filter: "blur(64px)",
          animation: "pulse 3s infinite",
          animationDelay: "1s"
        }} />
      </div>

      {/* Login Card */}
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
          background: "linear-gradient(90deg, rgba(37, 99, 235, 0.2), rgba(147, 51, 234, 0.2))",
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
                background: isListening ? "rgba(59, 130, 246, 0.3)" : "transparent",
                animation: isListening ? "ping 1.5s infinite" : "none"
              }} />
              <div style={{
                position: "relative",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: isListening 
                  ? "linear-gradient(135deg, #3b82f6, #9333ea)" 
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
                  {isListening ? "🎤" : "🔇"}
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
                      background: "#3b82f6",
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
            background: "linear-gradient(135deg, #bfdbfe, #e9d5ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: "0 0 8px 0"
          }}>
            Voice Login
          </h1>
          <p style={{
            color: "rgba(255, 255, 255, 0.6)",
            fontSize: "14px",
            margin: 0
          }}>
            {isListening 
              ? `Listening for ${listeningField || 'command'}...` 
              : "Click mic and speak or type below"}
          </p>
        </div>

        {/* Form */}
        <div style={{ padding: "32px" }}>
          <form onSubmit={handleSubmit}>
            {/* Email Field with Voice */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block",
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px"
              }}>
                Email Address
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
                  📧
                </span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 44px",
                    background: listeningField === "email" 
                      ? "rgba(59, 130, 246, 0.15)" 
                      : "rgba(255, 255, 255, 0.05)",
                    border: `1px solid ${
                      listeningField === "email" 
                        ? '#3b82f6' 
                        : error && !formData.email 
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
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.background = "rgba(59, 130, 246, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = error && !formData.email 
                      ? 'rgba(239, 68, 68, 0.5)' 
                      : 'rgba(255, 255, 255, 0.1)';
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput("email")}
                  style={{
                    position: "absolute",
                    right: "12px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: listeningField === "email" ? "#3b82f6" : "rgba(255, 255, 255, 0.5)",
                    fontSize: "20px"
                  }}
                >
                  🎤
                </button>
              </div>
            </div>

            {/* Password Field with Voice */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px"
              }}>
                Password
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
                  🔒
                </span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 44px",
                    background: listeningField === "password" 
                      ? "rgba(59, 130, 246, 0.15)" 
                      : "rgba(255, 255, 255, 0.05)",
                    border: `1px solid ${
                      listeningField === "password" 
                        ? '#3b82f6' 
                        : error && !formData.password 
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
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.background = "rgba(59, 130, 246, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = error && !formData.password 
                      ? 'rgba(239, 68, 68, 0.5)' 
                      : 'rgba(255, 255, 255, 0.1)';
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput("password")}
                  style={{
                    position: "absolute",
                    right: "12px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: listeningField === "password" ? "#3b82f6" : "rgba(255, 255, 255, 0.5)",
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
              {["restart", "submit", "clear"].map((cmd) => (
                <span key={cmd} style={{
                  background: "rgba(59, 130, 246, 0.1)",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  color: "#93c5fd",
                  border: "1px solid rgba(59, 130, 246, 0.3)"
                }}>
                  say "{cmd}"
                </span>
              ))}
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
                background: "rgba(34, 197, 94, 0.1)",
                border: "1px solid rgba(34, 197, 94, 0.3)",
                borderRadius: "10px",
                padding: "12px",
                marginBottom: "20px"
              }}>
                <span style={{ fontSize: "18px", color: "#22c55e" }}>✅</span>
                <span style={{ color: "#22c55e", fontSize: "14px" }}>Login successful! Welcome back.</span>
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
                  : "linear-gradient(135deg, #3b82f6, #9333ea)",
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
                  Logging in...
                </>
              ) : success ? (
                <>
                  <span>✓</span>
                  Success!
                </>
              ) : (
                <>
                  <span>🔓</span>
                  Sign In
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

export default TestLogin;