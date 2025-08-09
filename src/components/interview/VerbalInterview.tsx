import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, PhoneCall, MicOff, Volume2, VolumeX, Pause, Play, PhoneOff } from 'lucide-react';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Adam

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

type Turn = 'user' | 'ai';

interface VerbalInterviewProps {
  candidateName: string;
  jobRole: string;
  onInterviewEnd: () => void;
}

const VerbalInterview: React.FC<VerbalInterviewProps> = ({
  candidateName,
  jobRole,
  onInterviewEnd,
}) => {
  const [currentTurn, setCurrentTurn] = useState<Turn>('ai');
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [pendingAIText, setPendingAIText] = useState('');
  const [isPaused, setIsPaused] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null); // For SpeechRecognition API

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (isRecording) setIsRecording(false);
  };

  const generateAIResponse = async (userMessage: string) => {
    if (!userMessage.trim()) {
      setCurrentTurn('user');
      return;
    }
    
    setIsProcessing(true);
    const userMessageObj: Message = { id: Date.now().toString(), sender: 'user', text: userMessage, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMessageObj]);
    setTranscript('');
    
    try {
      const conversationContext = [...chatMessages, userMessageObj].map(msg => ({
        role: msg.sender === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));
      
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: conversationContext,
            system_instruction: {
              role: "system",
              parts: [{ 
                text: `You are an AI interviewer for a ${jobRole} role. Candidate: ${candidateName}. Keep responses to 1-2 sentences. If the user asks an irrelevant question, professionally steer them back to the interview.` 
              }]
            },
          }),
        }
      );
      
      if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
      
      const data = await response.json();
      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't process that. Could you repeat?";
      
      const aiMessageObj: Message = { id: Date.now().toString(), sender: 'ai', text: aiText, timestamp: new Date() };
      setChatMessages(prev => [...prev, aiMessageObj]);
      setPendingAIText(aiText);
    } catch (error) {
      console.error("Error generating AI response:", error);
      const fallbackMsg = "I apologize, I'm having a technical issue. Let's try that again.";
      const errorMessage: Message = { id: Date.now().toString(), sender: 'ai', text: fallbackMsg, timestamp: new Date() };
      setChatMessages(prev => [...prev, errorMessage]);
      setPendingAIText(fallbackMsg);
    } finally {
      setIsProcessing(false);
      setCurrentTurn('ai');
    }
  };

  const startRecording = () => {
    if (isRecording || isMuted || isPaused || !recognitionRef.current) return;
    try {
      recognitionRef.current.start();
        setIsRecording(true);
    } catch (error) {
      console.error("Speech recognition could not be started:", error);
      setIsRecording(false);
    }
  };

  const speakText = async (text: string) => {
    if (!text || isSpeakerMuted) return;
    
    setIsAISpeaking(true);
    
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'xi-api-key': ELEVENLABS_API_KEY },
        body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
      });
      
      if (!response.ok) throw new Error(`ElevenLabs API error: ${response.status}`);
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      await new Promise<void>((resolve) => {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
    } catch (error) {
      console.error("Error with ElevenLabs API:", error);
    } finally {
      setIsAISpeaking(false);
    }
  };

  useEffect(() => {
    const manageTurn = async () => {
      if (isPaused) {
        stopRecording();
        return;
      }
      if (currentTurn === 'ai' && pendingAIText) {
        stopRecording();
        const textToSpeak = pendingAIText;
        setPendingAIText('');
        await speakText(textToSpeak);
        if (textToSpeak.toLowerCase().includes("thank you for your time")) {
          onInterviewEnd();
        } else {
          setCurrentTurn('user');
        }
      } else if (currentTurn === 'user' && !isRecording && !isAISpeaking && !isProcessing) {
        startRecording();
      }
    };
    manageTurn();
  }, [currentTurn, pendingAIText, isRecording, isAISpeaking, isProcessing, isPaused]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech Recognition is not supported by this browser.");
      alert("Speech Recognition is not supported by this browser. Please use Chrome or Edge.");
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(interimTranscript);
      if (finalTranscript) {
        stopRecording();
        generateAIResponse(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
    };

    recognition.onend = () => {
      if(isRecording) setIsRecording(false);
    };

    recognitionRef.current = recognition;

    const greetingText = `Hello ${candidateName}, thank you for joining. I'm your AI interviewer for the ${jobRole} role. Let's start with a classic: could you tell me a bit about yourself?`;
    setChatMessages([{ id: Date.now().toString(), sender: 'ai', text: greetingText, timestamp: new Date() }]);
    setPendingAIText(greetingText);
    
    const timer = setInterval(() => {
        if (!isPaused) {
            setTimeElapsed(prev => prev + 1)
        }
    }, 1000);

    return () => {
      clearInterval(timer);
      stopRecording();
      if(audioRef.current) audioRef.current.pause();
    };
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const lastMessage = chatMessages[chatMessages.length - 1];
  const displayMessage = isProcessing ? "Thinking..." : (isAISpeaking && lastMessage?.text ? lastMessage.text : (currentTurn === 'user' ? "Your turn..." : (lastMessage?.text || "Starting...")));

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-6">
          <p className="text-lg font-medium">{jobRole} Interview</p>
          <p className="text-sm text-gray-400">with {candidateName}</p>
          <p className="text-sm text-gray-400 mt-2">{formatTime(timeElapsed)}</p>
        </div>
        <div className="relative w-48 h-48 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600 shadow-2xl mb-6">
          <motion.div
            animate={{ scale: isAISpeaking ? [1, 1.1, 1] : 1 }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-white opacity-10"
          ></motion.div>
          <PhoneCall size={64} className="text-white z-10" />
        </div>
        <div className="h-20 flex items-center justify-center text-center px-4">
            <p className="text-lg font-medium text-gray-300 leading-snug">
                {isPaused ? "Interview Paused" : (transcript ? <span className="text-green-300">{transcript}</span> : displayMessage)}
            </p>
        </div>
        <div className="flex justify-center items-center space-x-4 mt-6">
          <button onClick={() => setIsSpeakerMuted(!isSpeakerMuted)} className="p-4 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors">
            {isSpeakerMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
          
          <button onClick={() => setIsMuted(!isMuted)} className={`p-5 rounded-full transition-colors ${isMuted ? 'bg-red-500' : 'bg-gray-700 hover:bg-gray-600'}`}>
            {isMuted ? <MicOff size={28} /> : <Mic size={28} />}
          </button>
          
          <button onClick={() => setIsPaused(!isPaused)} className="p-4 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors">
            {isPaused ? <Play size={24} /> : <Pause size={24} />}
          </button>
          
           <button onClick={onInterviewEnd} className="p-4 bg-red-600 rounded-full hover:bg-red-500 transition-colors">
            <PhoneOff size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerbalInterview; 