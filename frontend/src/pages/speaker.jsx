import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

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
  const isSpeakingRef = useRef(false); // 🔥 prevents echo capture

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

    // 🎤 Start Listening
    const startListening = () => {
      try {
        recognition.start();
      } catch (err) {}
    };

    // 🔊 Speak Function (Echo Safe)
    const speak = (text, callback) => {
      try {
        recognition.stop();
      } catch (e) {}

      isSpeakingRef.current = true;

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.onend = () => {
        isSpeakingRef.current = false;

        // small delay prevents echo pickup
        setTimeout(() => {
          if (callback) callback();
        }, 400);
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    };

    const formatEmail = (text) => {
      return text
        .replace(/ at /g, "@")
        .replace(/ dot /g, ".")
        .replace(/ underscore /g, "_")
        .replace(/\s/g, "");
    };

    recognition.onresult = async (event) => {
      if (isSpeakingRef.current) return; // 🚫 ignore system voice

      const userSpeech = event.results[0][0].transcript.toLowerCase().trim();
      console.log("You said:", userSpeech);

      if (userSpeech.includes("restart")) {
        stepRef.current = "start";
        setFormData({
          name: "",
          phone: "",
          email: "",
          password: "",
          confirmPassword: "",
        });

        speak("Registration restarted. Say register to begin.", startListening);
        return;
      }

      switch (stepRef.current) {
        case "start":
          if (userSpeech === "register") {
            stepRef.current = "name";
            speak("What is your name?", startListening);
          } else {
            speak("Please say register to start.", startListening);
          }
          break;

        case "name":
          if (userSpeech.length < 2) {
            speak("Invalid name. Please say your name again.", startListening);
            return;
          }

          setFormData(prev => ({ ...prev, name: userSpeech }));
          stepRef.current = "phone";
          speak("What is your 10 digit phone number?", startListening);
          break;

        case "phone":
          const phoneDigits = userSpeech.replace(/\D/g, "");

          if (phoneDigits.length !== 10) {
            speak("Invalid phone number. Please say 10 digit number.", startListening);
            return;
          }

          setFormData(prev => ({ ...prev, phone: phoneDigits }));
          stepRef.current = "email";
          speak("What is your email address?", startListening);
          break;

        case "email":
          const formattedEmail = formatEmail(userSpeech);

          if (!formattedEmail.includes("@") || !formattedEmail.includes(".")) {
            speak("Invalid email. Say like name at gmail dot com.", startListening);
            return;
          }

          setFormData(prev => ({ ...prev, email: formattedEmail }));
          stepRef.current = "password";
          speak("Enter your password.", startListening);
          break;

        case "password":
          setFormData(prev => ({ ...prev, password: userSpeech }));
          stepRef.current = "confirmPassword";
          speak("Confirm your password.", startListening);
          break;

        case "confirmPassword":
          if (formDataRef.current.password !== userSpeech) {
            stepRef.current = "password";
            speak("Passwords do not match. Enter password again.", startListening);
            return;
          }

          setFormData(prev => ({ ...prev, confirmPassword: userSpeech }));
          stepRef.current = "confirmRegistration";

          speak(
            `Your name is ${formDataRef.current.name}. 
             Phone number is ${formDataRef.current.phone}. 
             Email is ${formDataRef.current.email}. 
             Do you want to submit registration? Say yes to confirm.`,
            startListening
          );
          break;

        case "confirmRegistration":
          if (userSpeech === "yes") {
            try {
              await axios.post(
                "http://localhost:3000/user/register",
                { ...formDataRef.current }
              );

              stepRef.current = "done";
              speak("Registration successful. Thank you.");
            } catch (error) {
              console.error(error);
              speak("Registration failed. Please try again later.", startListening);
            }
          } else {
            stepRef.current = "password";
            speak("Registration cancelled. Enter your password again.", startListening);
          }
          break;

        case "done":
          speak("Registration already completed. Say restart to begin again.");
          break;

        default:
          break;
      }
    };

    recognition.onend = () => {
      // ❌ No auto restart here (important fix)
    };

    recognition.onerror = (e) => {
      console.log("Recognition error:", e.error);
    };

    speak("Welcome. Say register to begin registration.", startListening);

    return () => {
      recognition.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div style={{ color: "white", padding: 40 }}>
      <h2>Voice Registration Running...</h2>
      <pre>{JSON.stringify(formData, null, 2)}</pre>
    </div>
  );
}

export default TestVoice;