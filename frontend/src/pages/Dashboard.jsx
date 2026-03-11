import { useContext, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { authContext } from "../context/authContext";

function Dashboard() { 
  const navigate = useNavigate();
  const { auth, loading } = useContext(authContext);
  
  console.log("Dashboard mounted - Auth:", auth, "Loading:", loading);
  
  const [balance, setBalance] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(window.speechSynthesis);
  const isSpeakingRef = useRef(false);
  const initialLoadRef = useRef(true);

  // Auth protection - wait for loading to complete
  useEffect(() => {
    console.log("Auth protection effect - Loading:", loading, "Auth:", auth);
    if (!loading) {
      if (!auth) {
        console.log("No auth found, redirecting to login");
        navigate("/login");
      } else {
        console.log("Auth found, user is authenticated");
      }
    }
  }, [auth, loading, navigate]);

  // Check for speech recognition support
  useEffect(() => {
    console.log("Checking speech recognition support");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.error("Speech recognition not supported in this browser");
      setVoiceSupported(false);
      return;
    }
    
    console.log("Speech recognition is supported");
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    console.log("Initializing speech recognition");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        
        console.log("Recognition object created:", recognition);
        
        recognition.onstart = () => {
          console.log("🎤 Recognition started - Listening for commands");
          setIsListening(true);
        };
        
        recognition.onresult = (event) => {
          console.log("🎤 Recognition result event:", event);
          const command = event.results[0][0].transcript.toLowerCase();
          const confidence = event.results[0][0].confidence;
          console.log("🎤 Voice command received:", command, "Confidence:", confidence);
          handleVoiceCommand(command);
        };
        
        recognition.onend = () => {
          console.log("🎤 Recognition ended");
          setIsListening(false);
        };
        
        recognition.onerror = (e) => {
          console.error("🎤 Speech error:", e.error, e.message);
          setIsListening(false);
          
          if (e.error === 'not-allowed') {
            console.log("Microphone permission denied");
            setVoiceSupported(false);
          }
        };
        
        recognitionRef.current = recognition;
        console.log("Recognition stored in ref");
        
        // Auto-start voice assistant on page load
        console.log("Setting timeout to auto-start voice assistant");
        const timer = setTimeout(() => {
          console.log("Auto-start timer triggered");
          if (!initialLoadRef.current) {
            console.log("Calling toggleVoiceAssistant from auto-start");
            toggleVoiceAssistant();
          } else {
            console.log("initialLoadRef is true, skipping auto-start");
            initialLoadRef.current = false;
            setTimeout(() => {
              console.log("Delayed auto-start attempt");
              toggleVoiceAssistant();
            }, 2000);
          }
        }, 3000);
        
        return () => {
          console.log("Cleaning up speech recognition");
          clearTimeout(timer);
          if (recognitionRef.current) {
            try {
              recognitionRef.current.stop();
            } catch (e) {
              console.log("Error stopping recognition:", e);
            }
          }
          if (synthesisRef.current) {
            synthesisRef.current.cancel();
          }
        };
      } catch (error) {
        console.error("Error creating recognition object:", error);
        setVoiceSupported(false);
      }
    } else {
      console.error("SpeechRecognition not available in window");
      setVoiceSupported(false);
    }
  }, []);

  // Don't speak anything on page refresh
  useEffect(() => {
    console.log("Cancelling any speaking on mount");
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
    }
  }, []);

  const speak = (text, callback) => {
    console.log("🔊 Speaking:", text);
    
    if (!synthesisRef.current) {
      console.error("Speech synthesis not available");
      if (callback) callback();
      return;
    }
    
    if (initialLoadRef.current) {
      console.log("Initial load, skipping speak");
      initialLoadRef.current = false;
      if (callback) callback();
      return;
    }
    
    if (synthesisRef.current.speaking) {
      console.log("Cancelling previous speech");
      synthesisRef.current.cancel();
    }
    
    isSpeakingRef.current = true;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onstart = () => {
      console.log("🔊 Speech started");
    };
    
    utterance.onend = () => {
      console.log("🔊 Speech ended");
      isSpeakingRef.current = false;
      if (callback) callback();
    };
    
    utterance.onerror = (e) => {
      console.error("🔊 Speech error:", e);
      isSpeakingRef.current = false;
      if (callback) callback();
    };
    
    synthesisRef.current.speak(utterance);
  };

  const startListening = () => {
    console.log("🎤 Attempting to start listening - Current state:", { 
      hasRecognition: !!recognitionRef.current, 
      isListening, 
      isSpeaking: isSpeakingRef.current 
    });
    
    if (recognitionRef.current && !isListening && !isSpeakingRef.current) {
      try {
        console.log("🎤 Calling recognition.start()");
        recognitionRef.current.start();
        console.log("🎤 recognition.start() called successfully");
      } catch (e) {
        console.error("🎤 Error starting recognition:", e);
        
        if (e.message.includes('started')) {
          console.log("Recognition already started, stopping first");
          try {
            recognitionRef.current.stop();
            setTimeout(() => {
              startListening();
            }, 200);
          } catch (stopError) {
            console.error("Error stopping recognition:", stopError);
          }
        }
      }
    } else {
      console.log("Cannot start listening - Conditions not met");
    }
  };

  const stopListening = () => {
    console.log("🛑 Stopping listening");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        console.log("Recognition stopped");
      } catch (e) {
        console.log("Error stopping recognition:", e);
      }
    }
    setIsListening(false);
  };

  const fetchBalance = async () => {
    console.log("Fetching balance for auth:", auth);
    setIsLoading(true);
    try {
      const response = await axios.get(`http://localhost:3000/user/${auth}`);
      console.log("Balance response:", response.data);
      const userBalance = response.data.Amount;
      setBalance(userBalance);
      
      if (!initialLoadRef.current) {
        const balanceText = `Your current balance is ₹${userBalance}. Do you want anything else?`;
        speak(balanceText, () => {
          setTimeout(() => {
            startListening();
          }, 500);
        });
      }
      
    } catch (error) {
      console.error("Error fetching balance:", error);
      if (!initialLoadRef.current) {
        speak("Sorry, I couldn't fetch your balance. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceCommand = (command) => {
    console.log("🎤 Processing command:", command);
    console.log("Current state:", { isListening });
    
    // Handle balance check
    if (command.includes("balance") || command.includes("check balance") || command.includes("show balance")) {
      console.log("Balance command detected");
      stopListening();
      fetchBalance();
    }
    // Handle send money - redirect to send money page
    else if (command.includes("send") || command.includes("money") || command.includes("transfer") || command.includes("pay")) {
      console.log("Send money command detected - redirecting to send money page");
      stopListening();
      speak("Opening send money form.");
      navigate("/SendMoney"); // Redirect to your send money page
    }
    // Handle general commands
    else if (command.includes("yes") || command.includes("yeah") || command.includes("sure")) {
      console.log("Yes command detected");
      stopListening();
      if (!initialLoadRef.current) {
        speak("What would you like to do? You can say check balance or send money.");
      }
      setTimeout(() => {
        startListening();
      }, 1000);
    }
    else if (command.includes("no") || command.includes("stop") || command.includes("cancel")) {
      console.log("No/stop command detected");
      stopListening();
      if (!initialLoadRef.current) {
        speak("Okay, voice assistant stopped. Click the mic to start again.");
      }
    }
    else if (command.includes("hello") || command.includes("hi") || command.includes("hey")) {
      console.log("Greeting detected");
      stopListening();
      if (!initialLoadRef.current) {
        speak("Hello! How can I help you? You can check your balance or send money.");
      }
      setTimeout(() => {
        startListening();
      }, 1000);
    } else {
      console.log("Unknown command:", command);
    }
  };

  const toggleVoiceAssistant = () => {
    console.log("Toggle voice assistant called. Current state:", { 
      isListening, 
      initialLoad: initialLoadRef.current 
    });
    
    initialLoadRef.current = false;
    
    if (isListening) {
      console.log("Stopping voice assistant");
      stopListening();
    } else {
      console.log("Starting voice assistant");
      speak("Voice assistant activated. What would you like to do? You can say check balance or send money.", () => {
        console.log("Welcome speech completed, starting listening");
        setTimeout(() => {
          startListening();
        }, 500);
      });
    }
  };

  const handleSendMoneyClick = () => {
    console.log("Send money button clicked - navigating to send money page");
    navigate("/SendMoney"); // Redirect to your send money page
  };

  // Show loading while checking auth
  if (loading) {
    console.log("Rendering loading spinner");
    return (
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2e1065 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <div style={{
          display: "inline-block",
          width: "50px",
          height: "50px",
          border: "3px solid rgba(255,255,255,0.1)",
          borderTopColor: "#3b82f6",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }} />
      </div>
    );
  }

  console.log("Rendering Dashboard UI");
  
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2e1065 100%)",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      position: "relative",
      overflow: "hidden"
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

      {/* Main dashboard content */}
      <div style={{
        position: "relative",
        zIndex: 10,
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "32px 24px"
      }}>
        {/* Debug Info - Remove in production */}
        <div style={{
          background: "rgba(0,0,0,0.5)",
          padding: "10px",
          marginBottom: "10px",
          borderRadius: "5px",
          color: "yellow",
          fontSize: "12px"
        }}>
          Debug: Voice Supported: {voiceSupported ? "✅" : "❌"} | 
          Listening: {isListening ? "✅" : "❌"} | 
          Auth: {auth ? "✅" : "❌"}
        </div>

        {/* Welcome header with voice assistant */}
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
              margin: "0 0 8px 0"
            }}>
              Welcome back! 👋
            </h1>
            <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "16px", margin: 0 }}>
              {isListening ? "🎤 Listening for commands..." : "Voice assistant ready"}
            </p>
          </div>
          
          {/* Voice Assistant Button */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {/* Voice indicator */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 255, 255, 0.05)",
              padding: "8px 16px",
              borderRadius: "30px",
              border: `1px solid ${isListening ? '#3b82f6' : 'rgba(255, 255, 255, 0.1)'}`
            }}>
              <span style={{
                width: "10px",
                height: "10px",
                background: isListening ? "#10b981" : "#3b82f6",
                borderRadius: "50%",
                animation: isListening ? "pulse 1s infinite" : "none"
              }} />
              <span style={{ color: "white", fontSize: "14px" }}>
                {isListening ? "Listening..." : "Voice Active"}
              </span>
            </div>
            
            {/* Mic button */}
            <button
              onClick={toggleVoiceAssistant}
              style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                background: isListening 
                  ? "linear-gradient(135deg, #ef4444, #dc2626)" 
                  : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)",
                transition: "transform 0.2s"
              }}
              onMouseEnter={(e) => e.target.style.transform = "scale(1.1)"}
              onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
            >
              {isListening ? "🔴" : "🎤"}
            </button>
          </div>
        </div>

        {/* Balance Display */}
        {balance !== null && (
          <div style={{
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.2))",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            borderRadius: "20px",
            padding: "24px",
            marginBottom: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}>
            <div>
              <h3 style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "16px", margin: "0 0 8px 0" }}>
                Current Balance
              </h3>
              <h2 style={{ color: "#10b981", fontSize: "48px", fontWeight: "bold", margin: 0 }}>
                ₹{balance.toLocaleString()}
              </h2>
            </div>
            <span style={{ fontSize: "64px", opacity: 0.5 }}>💰</span>
          </div>
        )}

        {/* Main action buttons */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "20px",
          marginBottom: "32px"
        }}>
          {/* Check Balance Button */}
          <button
            onClick={fetchBalance}
            disabled={isLoading}
            style={{
              padding: "40px",
              background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
              border: "none",
              borderRadius: "24px",
              color: "white",
              fontSize: "24px",
              fontWeight: "bold",
              cursor: isLoading ? "not-allowed" : "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "16px",
              opacity: isLoading ? 0.7 : 1,
              transition: "transform 0.2s",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)"
            }}
            onMouseEnter={(e) => !isLoading && (e.target.style.transform = "scale(1.02)")}
            onMouseLeave={(e) => !isLoading && (e.target.style.transform = "scale(1)")}
          >
            <span style={{ fontSize: "48px" }}>💰</span>
            <span>Check Balance</span>
            {isLoading && (
              <span style={{
                display: "inline-block",
                width: "20px",
                height: "20px",
                border: "2px solid white",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite"
              }} />
            )}
          </button>

          {/* Send Money Button - Link to send money page */}
          <button
            onClick={handleSendMoneyClick}
            style={{
              padding: "40px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              border: "none",
              borderRadius: "24px",
              color: "white",
              fontSize: "24px",
              fontWeight: "bold",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "16px",
              transition: "transform 0.2s",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)"
            }}
            onMouseEnter={(e) => e.target.style.transform = "scale(1.02)"}
            onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
          >
            <span style={{ fontSize: "48px" }}>💸</span>
            <span>Send Money</span>
          </button>
        </div>

        {/* Voice Command Status */}
        {isListening && (
          <div style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(10px)",
            padding: "16px 24px",
            borderRadius: "50px",
            border: "1px solid #3b82f6",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            zIndex: 100
          }}>
            <span style={{
              width: "12px",
              height: "12px",
              background: "#10b981",
              borderRadius: "50%",
              animation: "pulse 1s infinite"
            }} />
            <span style={{ color: "white" }}>Listening for commands...</span>
            <span style={{ color: "#3b82f6", fontSize: "12px" }}>
              Say "balance" or "send money"
            </span>
          </div>
        )}
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;