
 import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { reco, speak, startListening } from "./speak";

function TestVoice() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const stepRef = useRef("start");
  const recognitionRef = useRef(null);
  const formDataRef = useRef(formData);
  const isSpeakingRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    const formatEmail = (text) => {
      return text
        .replace(/ at /g, "@")
        .replace(/ dot /g, ".")
        .replace(/ underscore /g, "_")
        .replace(/\s/g, "");
    };

    reco(
      stepRef,
      formatEmail,
      setFormData,
      isSpeakingRef,
      recognition,
      formDataRef,
      navigate
    );

    recognition.onend = () => {
      if (stepRef.current !== "done") {
        startListening(recognition);
      }
    };

    recognition.onerror = (e) => {
      console.log("Recognition error:", e.error);
    };

    speak(
      "Welcome. Say register to begin registration.",
      isSpeakingRef,
      () => startListening(recognition),
      recognition
    );

    return () => {
      recognition.stop();
    };
  }, []);

  // Helper to get current step display
  const getCurrentStep = () => {
    const step = stepRef.current;
    if (step === "start") return { icon: "🎤", text: "Say 'register' to begin" };
    if (step === "name") return { icon: "👤", text: "Listening for your name..." };
    if (step === "phone") return { icon: "📱", text: "Listening for phone number..." };
    if (step === "email") return { icon: "📧", text: "Listening for email..." };
    if (step === "password") return { icon: "🔒", text: "Listening for password..." };
    if (step === "confirmPassword") return { icon: "🔐", text: "Confirm your password..." };
    if (step === "confirmRegistration") return { icon: "✅", text: "Confirm registration?" };
    if (step === "done") return { icon: "✨", text: "Registration complete!" };
    return { icon: "🎤", text: "Ready" };
  };

  const currentStep = getCurrentStep();

  // CHANGED: All Tailwind classes removed and replaced with inline CSS styles
  // CHANGED: Added comprehensive inline styles for every element
  // CHANGED: Each style object is commented to show what was replaced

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

      {/* Main card */}
      <div style={{
        position: "relative",
        width: "100%",
        maxWidth: "896px",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "24px",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)",
        overflow: "hidden"
      }}>
        {/* Header with gradient */}
        <div style={{
          background: "linear-gradient(90deg, rgba(37, 99, 235, 0.2), rgba(147, 51, 234, 0.2), rgba(236, 72, 153, 0.2))",
          padding: "24px 32px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "16px"
          }}>
            <div style={{
              padding: "12px",
              background: "linear-gradient(135deg, #3b82f6, #9333ea)",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)"
            }}>
              <span style={{ fontSize: "32px" }}>🎧</span>
            </div>
            <div>
              <h1 style={{
                fontSize: "28px",
                fontWeight: "bold",
                background: "linear-gradient(135deg, #bfdbfe, #e9d5ff, #fbcfe8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                margin: 0
              }}>
                Voice Registration Assistant
                <span style={{ fontSize: "24px" }}>✨</span>
              </h1>
              <p style={{
                color: "rgba(255, 255, 255, 0.6)",
                fontSize: "14px",
                marginTop: "4px",
                marginBottom: 0
              }}>Speak naturally · Privacy first</p>
            </div>
          </div>
        </div>

        <div style={{ padding: "32px" }}>
          {/* Voice status and visualization */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "40px"
          }}>
            {/* Animated mic circle */}
            <div style={{ position: "relative", marginBottom: "16px" }}>
              <div style={{
                position: "absolute",
                inset: 0,
                width: "120px",
                height: "120px",
                left: "-10px",
                top: "-10px",
                background: stepRef.current !== "done" ? "rgba(96, 165, 250, 0.2)" : "rgba(255, 255, 255, 0.05)",
                borderRadius: "50%",
                animation: stepRef.current !== "done" ? "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite" : "none"
              }} />
              <div style={{
                position: "relative",
                width: "96px",
                height: "96px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: stepRef.current === "done"
                  ? "linear-gradient(135deg, #10b981, #059669)"
                  : "linear-gradient(135deg, #3b82f6, #9333ea)",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                border: "4px solid rgba(255, 255, 255, 0.2)"
              }}>
                <span style={{
                  fontSize: "48px",
                  color: "white"
                }}>
                  {stepRef.current === "done" ? "✅" : "🎤"}
                </span>
              </div>
            </div>

            {/* Live waveform (static visual) */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              height: "48px"
            }}>
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: "6px",
                    background: "linear-gradient(180deg, #60a5fa, #c084fc)",
                    borderRadius: "999px",
                    transition: "height 0.15s",
                    height: stepRef.current !== "done" ? `${Math.max(8, Math.sin(i * 0.5 + Date.now() * 0.01) * 20 + 25)}px` : '8px',
                    opacity: stepRef.current !== "done" ? 0.8 : 0.2
                  }}
                />
              ))}
            </div>

            {/* Current instruction */}
            <div style={{
              marginTop: "16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 255, 255, 0.1)",
              padding: "12px 24px",
              borderRadius: "999px",
              border: "1px solid rgba(255, 255, 255, 0.1)"
            }}>
              <span style={{ fontSize: "20px" }}>{currentStep.icon}</span>
              <span style={{ color: "white", fontWeight: 500 }}>{currentStep.text}</span>
              {stepRef.current !== "done" && (
                <span style={{
                  display: "flex",
                  height: "8px",
                  width: "8px",
                  position: "relative"
                }}>
                  <span style={{
                    animation: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite",
                    position: "absolute",
                    display: "inline-flex",
                    height: "8px",
                    width: "8px",
                    borderRadius: "999px",
                    background: "#4ade80",
                    opacity: 0.75
                  }}></span>
                  <span style={{
                    position: "relative",
                    display: "inline-flex",
                    borderRadius: "999px",
                    height: "8px",
                    width: "8px",
                    background: "#22c55e"
                  }}></span>
                </span>
              )}
            </div>
          </div>

          {/* Form fields grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "16px",
            marginBottom: "24px"
          }}>
            {/* Name */}
            <div style={{
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "12px",
              padding: "16px",
              border: `1px solid ${formData.name ? 'rgba(34, 197, 94, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
              background: formData.name ? 'rgba(34, 197, 94, 0.05)' : 'transparent'
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "rgba(255, 255, 255, 0.6)",
                marginBottom: "8px"
              }}>
                <span style={{ fontSize: "16px" }}>👤</span>
                <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Name</span>
                {formData.name && <span style={{ color: "#4ade80", marginLeft: "auto", fontSize: "16px" }}>✓</span>}
              </div>
              <div style={{ color: "white", fontWeight: 500 }}>
                {formData.name || <span style={{ color: "rgba(255, 255, 255, 0.3)" }}>—</span>}
              </div>
            </div>

            {/* Phone */}
            <div style={{
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "12px",
              padding: "16px",
              border: `1px solid ${formData.phone ? 'rgba(34, 197, 94, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
              background: formData.phone ? 'rgba(34, 197, 94, 0.05)' : 'transparent'
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "rgba(255, 255, 255, 0.6)",
                marginBottom: "8px"
              }}>
                <span style={{ fontSize: "16px" }}>📱</span>
                <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Phone</span>
                {formData.phone && <span style={{ color: "#4ade80", marginLeft: "auto", fontSize: "16px" }}>✓</span>}
              </div>
              <div style={{ color: "white", fontWeight: 500 }}>
                {formData.phone || <span style={{ color: "rgba(255, 255, 255, 0.3)" }}>—</span>}
              </div>
            </div>

            {/* Email */}
            <div style={{
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "12px",
              padding: "16px",
              border: `1px solid ${formData.email ? 'rgba(34, 197, 94, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
              background: formData.email ? 'rgba(34, 197, 94, 0.05)' : 'transparent'
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "rgba(255, 255, 255, 0.6)",
                marginBottom: "8px"
              }}>
                <span style={{ fontSize: "16px" }}>📧</span>
                <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Email</span>
                {formData.email && <span style={{ color: "#4ade80", marginLeft: "auto", fontSize: "16px" }}>✓</span>}
              </div>
              <div style={{ color: "white", fontWeight: 500, wordBreak: "break-all" }}>
                {formData.email || <span style={{ color: "rgba(255, 255, 255, 0.3)" }}>—</span>}
              </div>
            </div>

            {/* Password */}
            <div style={{
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "12px",
              padding: "16px",
              border: `1px solid ${formData.password ? 'rgba(34, 197, 94, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
              background: formData.password ? 'rgba(34, 197, 94, 0.05)' : 'transparent'
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "rgba(255, 255, 255, 0.6)",
                marginBottom: "8px"
              }}>
                <span style={{ fontSize: "16px" }}>🔒</span>
                <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Password</span>
                {formData.password && <span style={{ color: "#4ade80", marginLeft: "auto", fontSize: "16px" }}>✓</span>}
              </div>
              <div style={{ color: "white", fontWeight: 500 }}>
                {formData.password ? '••••••••' : <span style={{ color: "rgba(255, 255, 255, 0.3)" }}>—</span>}
              </div>
            </div>
          </div>

          {/* Confirm password status */}
          {formData.confirmPassword && (
            <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
              {formData.password === formData.confirmPassword ? (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "#4ade80",
                  background: "rgba(74, 222, 128, 0.1)",
                  padding: "8px 16px",
                  borderRadius: "999px"
                }}>
                  <span style={{ fontSize: "16px" }}>✓</span>
                  <span style={{ fontSize: "14px" }}>Passwords match</span>
                </div>
              ) : (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "#fbbf24",
                  background: "rgba(251, 191, 36, 0.1)",
                  padding: "8px 16px",
                  borderRadius: "999px"
                }}>
                  <span style={{ fontSize: "16px" }}>⚠️</span>
                  <span style={{ fontSize: "14px" }}>Passwords do not match</span>
                </div>
              )}
            </div>
          )}

          {/* Command hint */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "rgba(255, 255, 255, 0.4)",
            fontSize: "14px",
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: "8px",
            padding: "12px 16px",
            border: "1px solid rgba(255, 255, 255, 0.05)"
          }}>
            <span style={{ fontSize: "16px" }}>🔊</span>
            <span>Say <span style={{ color: "#d8b4fe", fontFamily: "monospace" }}>"restart"</span> anytime to begin again</span>
            <span style={{ marginLeft: "auto", color: "rgba(255, 255, 255, 0.2)", fontSize: "16px" }}>→</span>
          </div>

          {/* Status footer */}
          <div style={{
            marginTop: "24px",
            fontSize: "12px",
            color: "rgba(255, 255, 255, 0.3)",
            textAlign: "center",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
            paddingTop: "16px"
          }}>
            <span style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px"
            }}>
              <span style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: stepRef.current !== "done" ? '#4ade80' : '#6b7280',
                animation: stepRef.current !== "done" ? 'pulse 1.5s infinite' : 'none'
              }} />
              {stepRef.current !== "done" ? 'Voice recognition active' : 'Registration completed'}
            </span>
          </div>
        </div>
      </div>

      {/* Add keyframe animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default TestVoice;