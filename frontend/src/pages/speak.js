// speak.js
import axios from "axios";

/* ===============================
   TEXT TO SPEECH
================================ */
export const speak = (text, isSpeakingRef, callback, recognition) => {
  try {
    if (recognition) recognition.stop();
  } catch (e) {}

  isSpeakingRef.current = true;

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.onend = () => {
    isSpeakingRef.current = false;
    if (callback) callback();
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

/* ===============================
   START LISTENING SAFELY
================================ */
export const startListening = (recognition) => {
  if (!recognition) return;

  try {
    recognition.start();
  } catch (err) {
    // prevents "already started" crash
  }
};

/* ===============================
   VOICE FLOW CONTROLLER
================================ */
export function reco(
  stepRef,
  formatEmail,
  setFormData,
  isSpeakingRef,
  recognition,
  formDataRef,
  navigate
) {
  recognition.onresult = async (event) => {
    const spokenText = event.results[0][0].transcript;
    const userSpeech = spokenText.toLowerCase().trim();

    console.log("You said:", spokenText);

    /* ===============================
       RESTART COMMAND
    ================================ */
    if (userSpeech.includes("restart")) {
      stepRef.current = "start";

      setFormData({
        name: "",
        phone: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      speak(
        "Registration restarted. Say register to begin.",
        isSpeakingRef,
        () => startListening(recognition),
        recognition
      );
      return;
    }

    /* ===============================
       STEP FLOW
    ================================ */
    switch (stepRef.current) {
      case "start":
        if (userSpeech.includes("register")) {
          stepRef.current = "name";
          speak(
            "What is your name?",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
        } else {
          speak(
            "Please say register to start.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
        }
        break;

      case "name":
        if (userSpeech.length < 2) {
          speak(
            "Invalid name. Please say your name again.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
          return;
        }

        setFormData((prev) => ({ ...prev, name: spokenText }));
        stepRef.current = "phone";

        speak(
          "What is your 10 digit phone number?",
          isSpeakingRef,
          () => startListening(recognition),
          recognition
        );
        break;

      case "phone":
        const phoneDigits = userSpeech.replace(/\D/g, "");

        if (phoneDigits.length !== 10) {
          speak(
            "Invalid phone number. Please say 10 digit number.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
          return;
        }

        setFormData((prev) => ({ ...prev, phone: phoneDigits }));
        stepRef.current = "email";

        speak(
          "What is your email address?",
          isSpeakingRef,
          () => startListening(recognition),
          recognition
        );
        break;

      case "email":
        const formattedEmail = formatEmail(userSpeech);

        if (!formattedEmail.includes("@") || !formattedEmail.includes(".")) {
          speak(
            "Invalid email. Say like name at gmail dot com.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
          return;
        }

        setFormData((prev) => ({ ...prev, email: formattedEmail }));
        stepRef.current = "password";

        speak(
          "Enter your password.",
          isSpeakingRef,
          () => startListening(recognition),
          recognition
        );
        break;

      case "password":
        setFormData((prev) => ({
          ...prev,
          password: spokenText.trim(),
        }));

        stepRef.current = "confirmPassword";

        speak(
          "Confirm your password.",
          isSpeakingRef,
          () => startListening(recognition),
          recognition
        );
        break;

      case "confirmPassword":
        const confirmPassword = spokenText.trim();

        if (formDataRef.current.password !== confirmPassword) {
          stepRef.current = "password";
          speak(
            "Passwords do not match. Enter password again.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
          return;
        }

        setFormData((prev) => ({
          ...prev,
          confirmPassword,
        }));

        stepRef.current = "confirmRegistration";

        speak(
          `Registration complete.
           Your name is ${formDataRef.current.name}.
           Your phone number is ${formDataRef.current.phone}.
           Your email is ${formDataRef.current.email}.`,
          isSpeakingRef,
          () =>
            speak(
              "Do you want to submit the registration? Say yes to confirm.",
              isSpeakingRef,
              () => startListening(recognition),
              recognition
            ),
          recognition
        );
        break;

      case "confirmRegistration":
        if (userSpeech.includes("yes")) {
          try {
            await axios.post("http://localhost:3000/user/register", {
              ...formDataRef.current,
            });

            stepRef.current = "done";

            speak(
              "Registration successful. Redirecting to login.",
              isSpeakingRef,
              null,
              recognition
            );

            setTimeout(() => {
              navigate("/login");
            }, 2000);
          } catch (error) {
            speak(
              "There was an error during registration.",
              isSpeakingRef,
              () => startListening(recognition),
              recognition
            );
          }
        } else {
          stepRef.current = "password";
          speak(
            "Registration cancelled. Enter your password again.",
            isSpeakingRef,
            () => startListening(recognition),
            recognition
          );
        }
        break;

      case "done":
        speak(
          "Registration already completed. Say restart to begin again.",
          isSpeakingRef,
          () => startListening(recognition),
          recognition
        );
        break;

      default:
        break;
    }
  };
}