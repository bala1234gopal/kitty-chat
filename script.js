const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const voiceToggle = document.getElementById("voiceToggle");
const characterStatus = document.getElementById("characterStatus");
const characterImg = document.getElementById("characterImg");
const heartBox = document.getElementById("heartBox");

const BACKEND_URL = "http://localhost:3000/chat";

let voiceEnabled = true;
let isListening = false;

function addMessage(text, sender) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function setCharacterStatus(text) {
  characterStatus.textContent = text;
}

function startTalkingAnimation() {
  if (characterImg) characterImg.classList.add("talking");
}

function stopTalkingAnimation() {
  if (characterImg) characterImg.classList.remove("talking");
}

function createHearts(count = 4) {
  if (!heartBox) return;

  const heartSymbols = ["💗", "💖", "💕", "💞"];

  for (let i = 0; i < count; i++) {
    const heart = document.createElement("div");
    heart.className = "heart";
    heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
    heart.style.left = `${20 + Math.random() * 60}%`;
    heart.style.animationDuration = `${1.5 + Math.random() * 1.2}s`;
    heartBox.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 2600);
  }
}

function speakText(text) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1.35;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.name.toLowerCase().includes("samantha")) ||
    voices.find((v) => v.name.toLowerCase().includes("female")) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) ||
    voices[0];

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    startTalkingAnimation();
    createHearts(3);
  };

  utterance.onend = () => {
    stopTalkingAnimation();
  };

  utterance.onerror = () => {
    stopTalkingAnimation();
  };

  window.speechSynthesis.speak(utterance);
}

async function sendMessage(textFromMic = null) {
  const text = textFromMic || userInput.value.trim();

  if (!text) return;

  addMessage(text, "user");
  if (!textFromMic) userInput.value = "";
  setCharacterStatus("Thinking... 💭");

  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: text })
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.reply || "Aww... say that again cutie 💗";

    addMessage(reply, "bot");
    setCharacterStatus(reply);
    speakText(reply);
    createHearts(4);
  } catch (error) {
    console.error("Send message error:", error);
    addMessage("Backend connection error. Check if backend is running.", "bot");
    setCharacterStatus("Backend connection error.");
  }
}

if (sendBtn) {
  sendBtn.addEventListener("click", () => {
    sendMessage();
  });
}

if (userInput) {
  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  });
}

if (voiceToggle) {
  voiceToggle.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    voiceToggle.textContent = `Voice: ${voiceEnabled ? "ON" : "OFF"}`;

    if (!voiceEnabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      stopTalkingAnimation();
    }
  });
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.continuous = false;

  micBtn.addEventListener("click", () => {
    if (isListening) {
      recognition.stop();
      return;
    }
    recognition.start();
  });

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("listening");
    micBtn.textContent = "🎙️";
    setCharacterStatus("I'm listening... 👂");
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    userInput.value = transcript;
    setCharacterStatus(`You said: ${transcript}`);
    sendMessage(transcript);
  };

  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove("listening");
    micBtn.textContent = "🎤";
  };

  recognition.onerror = (event) => {
    isListening = false;
    micBtn.classList.remove("listening");
    micBtn.textContent = "🎤";
    setCharacterStatus(`Mic error: ${event.error}`);
  };
} else if (micBtn) {
  micBtn.disabled = true;
  micBtn.textContent = "N/A";
}

addMessage("Hi cutie 💗 Talk to me...", "bot");