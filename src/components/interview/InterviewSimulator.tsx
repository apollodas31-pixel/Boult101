import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Mic, Video, BrainCircuit, VideoOff } from 'lucide-react'; // Import icons
import '../../styles/animations.css';
import VirtualInterviewInterface from './VirtualInterviewInterface';
import VerbalInterview from './VerbalInterview'; // Import the new component

// TODO: Move these API keys to a .env.local file for security
const GEMINI_API_KEY = "AIzaSyDDxX4IVAPoQ26CUura4Wse2XjKY85t7po";
const ELEVENLABS_API_KEY = "sk_271dbd1f3f3934f185cdf9eecf0968dfd2bfd56cedebf55e";
const ASSEMBLYAI_API_KEY = "fdc1d271a6b34b7ab5e03285547a0d39";

interface InterviewSimulatorProps {
  // No props are needed for now
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface SuggestedReply {
  id: string;
  text: string;
}

type Turn = 'user' | 'ai';

const InterviewSimulator: React.FC<InterviewSimulatorProps> = () => {
  // General state
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [configurationScreenVisible, setConfigurationScreenVisible] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Configuration state
  const [candidateName, setCandidateName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [company, setCompany] = useState('');
  const [language, setLanguage] = useState('English');
  const [interviewQuestions, setInterviewQuestions] = useState<string[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Text-based interview state
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [suggestedReplies, setSuggestedReplies] = useState<SuggestedReply[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // Verbal interview state
  const [currentTurn, setCurrentTurn] = useState<Turn>('ai');
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponseText, setAiResponseText] = useState('');
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [verbalAnswer, setVerbalAnswer] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const transcriberRef = useRef<any>(null);
  const recorderRef = useRef<any>(null);

  const speakText = async (text: string): Promise<void> => {
    if (!text || isSpeakerMuted) return Promise.resolve();
    
    setIsAISpeaking(true);
    console.log("Speaking:", text);
    
    try {
      // Select voice based on language
      const voiceId = "21m00Tcm4TlvDq8ikWAM"; // Default English voice
      
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text: text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      });
      
      if (!response.ok) {
        throw new Error(`ElevenLabs API error: ${response.status}`);
      }
      
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      return new Promise((resolve) => {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        
        audio.onended = () => {
          setIsAISpeaking(false);
          resolve();
        };
        
        audio.onerror = () => {
          console.error("Audio playback error");
          setIsAISpeaking(false);
          resolve();
        };
        
        audio.play().catch(error => {
          console.error("Audio play error:", error);
          setIsAISpeaking(false);
          resolve();
        });
      });
    } catch (error) {
      console.error("Error with ElevenLabs API:", error);
      setIsAISpeaking(false);
      return Promise.resolve();
    }
  };

  const getPersonalizedQuestions = (name: string) => {
    const allQuestions = [
      `Alright, ${name}, let's start. Tell me about yourself and your background.`,
      `What made you interested in this position, ${name}?`,
      "Can you describe a challenging situation you faced at work and how you handled it?",
      `What would you say are your greatest strengths, ${name}? And what about your weaknesses?`,
      `Where do you see yourself in 5 years, ${name}?`,
      `Why should we hire you for this role, ${name}?`,
      "Do you have any questions for me?"
    ];
    return allQuestions;
  };
  
  // Suggested replies based on the current question
  const getSuggestedReplies = (questionIndex: number): SuggestedReply[] => {
    const repliesByQuestion: Record<number, SuggestedReply[]> = {
      0: [
        { id: '1', text: "I have X years of experience in this field..." },
        { id: '2', text: "My background is in..." },
        { id: '3', text: "I graduated from..." }
      ],
      1: [
        { id: '1', text: "I'm passionate about..." },
        { id: '2', text: "This role aligns with my skills in..." },
        { id: '3', text: "I've been following your company for..." }
      ],
      2: [
        { id: '1', text: "In my previous role, I faced..." },
        { id: '2', text: "I once had to deal with..." },
        { id: '3', text: "A challenge I overcame was..." }
      ],
      3: [
        { id: '1', text: "My strengths include..." },
        { id: '2', text: "I excel at..." },
        { id: '3', text: "One area I'm working to improve is..." }
      ],
      4: [
        { id: '1', text: "I aim to grow into..." },
        { id: '2', text: "My career goals include..." },
        { id: '3', text: "I hope to develop expertise in..." }
      ],
      5: [
        { id: '1', text: "My experience in X would be valuable because..." },
        { id: '2', text: "I bring a unique perspective on..." },
        { id: '3', text: "My skills directly address your needs in..." }
      ],
      6: [
        { id: '1', text: "What does success look like in this role?" },
        { id: '2', text: "How would you describe the team culture?" },
        { id: '3', text: "What are the biggest challenges facing the team right now?" }
      ]
    };
    
    return repliesByQuestion[questionIndex] || [];
  };
  
  // Effects for scrolling to bottom of chat and timer
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (interviewStarted) {
      // Start the timer
      intervalRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [interviewStarted]);

  const startInterview = () => {
    if (candidateName && jobRole) {
      if (selectedMode === 'Chat-Based') {
        const personalizedQuestions = getPersonalizedQuestions(candidateName);
        const shuffledQuestions = [...personalizedQuestions].sort(() => Math.random() - 0.5);
        setInterviewQuestions(shuffledQuestions);
        setCurrentQuestion(0);
      }
      
      setConfigurationScreenVisible(false);
      setInterviewStarted(true);
    }
  };
  
  // This effect starts the interview and the first turn for Verbal mode.
  useEffect(() => {
    if (interviewStarted && selectedMode) {
      if (selectedMode === 'Chat-Based') {
        setIsTyping(true);
        setTimeout(() => {
          const greetingText = `Hello, ${candidateName}. I'm your AI interviewer for the ${jobRole} role at ${company || 'the company'}. This interview will cover behavioral and technical questions. Let's begin.`;
          const greetingMessage: Message = { id: Date.now().toString(), sender: 'ai', text: greetingText, timestamp: new Date() };
          setMessages([greetingMessage]);
          setIsTyping(false);
          setTimeout(() => askNextQuestion(), 1000);
        }, 1500);
      }
    }
  }, [interviewStarted, selectedMode]);

  // Format time as mm:ss
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Ask the next question
  const askNextQuestion = () => {
    if (currentQuestion < interviewQuestions.length) {
      setTranscript('');
      setVerbalAnswer('');
      setShowTextInput(false);
      
      if (selectedMode === 'Verbal' || selectedMode === 'Virtual') {
        setIsAISpeaking(true);
        setTimeout(() => setIsAISpeaking(false), 2500); 
      } else {
        setIsTyping(true);
      }
      
      setTimeout(() => {
        const questionText = interviewQuestions[currentQuestion];
        const question: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          text: questionText,
          timestamp: new Date()
        };
        
        if (selectedMode === 'Chat-Based') {
          setMessages(prev => [...prev, question]);
          setSuggestedReplies(getSuggestedReplies(currentQuestion));
          setIsTyping(false);
        }
      }, selectedMode === 'Chat-Based' ? 1500 : 0);
    } else {
      // Interview complete
      const closingText = `Thank you for completing this interview! I hope it was helpful practice for your job search.`;
      if (selectedMode === 'Chat-Based') {
        setIsTyping(true);
        setTimeout(() => {
          setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text: closingText, timestamp: new Date() }]);
          setSuggestedReplies([]);
          setIsTyping(false);
        }, 1500);
      } else {
        setIsAISpeaking(true);
        // In a real app, you might speak this text. For now, we just update chat.
        setChatMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text: closingText, timestamp: new Date() }]);
        setTimeout(() => setIsAISpeaking(false), 2500);
      }
      
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  };

  // Handle user sending a message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentInput.trim()) return;
    
    const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: currentInput, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setCurrentInput('');
    setCurrentQuestion(prev => prev + 1);
    setTimeout(() => askNextQuestion(), 500);
  };

  const handleSuggestedReply = (replyText: string) => {
    const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: replyText, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setCurrentQuestion(prev => prev + 1);
    setTimeout(() => askNextQuestion(), 500);
  };
  
  const handleSkipQuestion = () => {
    setCurrentQuestion(prev => prev + 1);
    askNextQuestion();
  };

  const toggleMute = () => setIsMuted(!isMuted);
  const togglePause = () => setIsPaused(!isPaused);
  const toggleChat = () => setShowChat(!showChat);
  
  const sendChatMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: chatInput, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setTimeout(() => {
      const aiResponse: Message = { id: Date.now().toString(), sender: 'ai', text: "I've received your message. Please continue.", timestamp: new Date() };
      setChatMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };
  
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    }
  };
  
  const generateAIResponse = async (userMessage: string) => {
    if (!userMessage.trim()) return;
    
    setIsProcessing(true);
    
    // Add user message to chat history
    const userMessageObj: Message = { 
      id: Date.now().toString(), 
      sender: 'user', 
      text: userMessage, 
      timestamp: new Date() 
    };
    setChatMessages(prev => [...prev, userMessageObj]);
    
    try {
      // Format conversation history for Gemini
      const conversationContext = chatMessages.map(msg => ({
        role: msg.sender === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));
      
      // Add current user message
      conversationContext.push({
        role: 'user',
        parts: [{ text: userMessage }]
      });
      
      // Call Gemini API
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: conversationContext,
            system_instruction: {
              role: "system",
              parts: [{ 
                text: `You are an AI interviewer conducting a job interview for a ${jobRole} position. 
                The candidate's name is ${candidateName}. 
                Ask relevant behavioral and technical questions. 
                Keep your responses concise (under 3 sentences).
                If the candidate asks irrelevant questions, politely redirect them to the interview.
                Be professional but conversational.` 
              }]
            },
          }),
        }
      );
      
      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }
      
      const data = await response.json();
      let aiResponseText = "I'm sorry, I couldn't process that. Let's continue with the interview.";
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        aiResponseText = data.candidates[0].content.parts[0].text;
      }
      
      // Add AI response to chat
      const aiMessageObj: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: aiResponseText,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, aiMessageObj]);
      
      // Speak the response
      setAiResponseText(aiResponseText);
      setCurrentTurn('ai');
      
    } catch (error) {
      console.error("Error generating AI response:", error);
      
      // Fallback response
      const fallbackResponse = "I apologize, but I'm having trouble processing that. Could you please repeat your answer?";
      const errorMessage: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        text: fallbackResponse,
        timestamp: new Date()
      };
      
      setChatMessages(prev => [...prev, errorMessage]);
      setAiResponseText(fallbackResponse);
      setCurrentTurn('ai');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Start recording with AssemblyAI Streaming API
  const startRecording = async () => {
    if (isMuted || isAISpeaking || isProcessing || transcriberRef.current) return;
    
    console.log("Starting real-time transcription...");
    
    try {
      const response = await fetch('/api/assemblyai/v2/realtime/token', {
        method: 'POST',
        headers: { 'authorization': ASSEMBLYAI_API_KEY },
        body: JSON.stringify({ expires_in: 3600 })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const socket = new WebSocket(`wss://api.assemblyai.com/v2/realtime/ws?sample_rate=16000&token=${data.token}`);
      transcriberRef.current = socket;

      socket.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.message_type === 'PartialTranscript') {
          setTranscript(msg.text);
        } else if (msg.message_type === 'FinalTranscript') {
          setTranscript(msg.text);
          if (msg.text.trim()) {
            // Immediately stop recording and process the response.
            // The isProcessing flag will prevent re-triggering.
            stopRecording(); 
            generateAIResponse(msg.text.trim());
          }
        }
      };

      socket.onerror = (event) => console.error("WebSocket Error:", event);
      socket.onclose = () => {
        transcriberRef.current = null;
        setIsRecording(false);
      };

      socket.onopen = async () => {
        setIsRecording(true);
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioContext = new AudioContext({ sampleRate: 16000 });
        await audioContext.audioWorklet.addModule('/recorder.worklet.js');
        const source = audioContext.createMediaStreamSource(stream);
        const workletNode = new AudioWorkletNode(audioContext, 'recorder-worklet');
        source.connect(workletNode);
        workletNode.connect(audioContext.destination);

        workletNode.port.onmessage = (event) => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(event.data); // Send raw binary data
          }
        };
        recorderRef.current = { audioContext, stream, workletNode };
      };

    } catch (error) {
      console.error("Error starting real-time transcription:", error);
    }
  };

  // Stop recording
  const stopRecording = async () => {
    if (transcriberRef.current && transcriberRef.current.readyState === WebSocket.OPEN) {
      transcriberRef.current.send(JSON.stringify({ terminate_session: true }));
    }
    transcriberRef.current = null;

    if (recorderRef.current) {
      recorderRef.current.workletNode.port.postMessage('stop');
      recorderRef.current.stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      await recorderRef.current.audioContext.close();
      recorderRef.current = null;
    }
    
    setIsRecording(false);
    // Do not clear transcript here, so it remains visible while Gemini processes.
  };
  
  const handleVerbalTextSubmit = () => {
    if (verbalAnswer.trim()) {
      setCurrentQuestion(prev => prev + 1);
      askNextQuestion();
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
    stopRecording();
    setInterviewStarted(false); 
    setConfigurationScreenVisible(false);
    setCandidateName('');
    setJobRole('');
    setCompany('');
    setLanguage('English');
    setTimeElapsed(0);
    setMessages([]);
    setCurrentInput('');
    setCurrentQuestion(0);
    setSuggestedReplies([]);
    setIsTyping(false);
    setTranscript('');
    setVerbalAnswer('');
    setShowTextInput(false);
    setIsRecording(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };
  
  const handleResetInterview = () => {
    // General state
    setSelectedMode(null);
    setConfigurationScreenVisible(false);
    setInterviewStarted(false);
    setTimeElapsed(0);
  
    // Configuration state
    setCandidateName('');
    setJobRole('');
    setCompany('');
    setLanguage('English');
    setInterviewQuestions([]);
    setCurrentQuestion(0);
  
    // Text-based interview state
    setMessages([]);
    setCurrentInput('');
    setSuggestedReplies([]);
    setIsTyping(false);
  
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };
  
  const renderModeSelection = () => {
    const cardVariants = { hidden: { opacity: 0, y: 50 }, visible: { opacity: 1, y: 0 } };
    const modes = [
      { name: 'Chat-Based', icon: <MessageSquare className="w-12 h-12 text-blue-500 mb-4" />, description: "Practice your interview skills in a classic chat format. Type your responses and get instant feedback." },
      { name: 'Verbal', icon: <Mic className="w-12 h-12 text-green-500 mb-4" />, description: "Simulate a voice interview. Speak your answers and get a feel for a real phone screen." },
      { name: 'Realistic Virtual Interview', icon: <BrainCircuit className="w-12 h-12 text-purple-500 mb-4" />, description: "Engage with an AI-powered avatar for a true-to-life virtual interview experience." },
    ];

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800">Choose Your Interview Mode</h1>
          <p className="text-lg text-gray-600 mt-2">Select the type of interview simulation you'd like to start.</p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
          {modes.map((mode, index) => (
            <motion.div
              key={mode.name}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 flex flex-col p-8 items-center text-center border-t-4 ${
                mode.name === 'Chat-Based' ? 'border-blue-500' : mode.name === 'Verbal' ? 'border-green-500' : 'border-purple-500'
              }`}
            >
              {mode.icon}
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">{mode.name}</h2>
              <p className="text-gray-600 mb-6 flex-grow">{mode.description}</p>
              <button
                onClick={() => {
                  setSelectedMode(mode.name);
                  setConfigurationScreenVisible(true);
                }}
                className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-colors ${
                  mode.name === 'Chat-Based' ? 'bg-blue-500 hover:bg-blue-600' : mode.name === 'Verbal' ? 'bg-green-500 hover:bg-green-600' : 'bg-purple-500 hover:bg-purple-600'
                }`}
              >
                Start Now
              </button>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.5 }} className="mt-12 bg-blue-50 border border-blue-200 text-blue-800 p-6 rounded-lg max-w-4xl w-full">
          <h3 className="text-xl font-semibold mb-2">Pro Tips for Interview Success:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Research the company before your interview.</li>
            <li>Prepare examples using the STAR method (Situation, Task, Action, Result).</li>
            <li>Practice common questions for your industry.</li>
            <li>Prepare thoughtful questions to ask the interviewer.</li>
            <li>Send a thank-you note after your interview.</li>
          </ul>
        </motion.div>
      </div>
    );
  };
  
  const renderConfigurationScreen = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-2xl">
        <div className="flex items-center mb-6">
          <button onClick={() => setConfigurationScreenVisible(false)} className="text-gray-600 hover:text-gray-900 mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Interview Setup for {selectedMode}</h1>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="candidateName" className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
              <input type="text" id="candidateName" value={candidateName} onChange={(e) => setCandidateName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g., Jane Doe" />
            </div>
            <div>
              <label htmlFor="jobRole" className="block text-sm font-medium text-gray-700 mb-1">Job Role</label>
              <input type="text" id="jobRole" value={jobRole} onChange={(e) => setJobRole(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g., Software Engineer" />
            </div>
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">Company (Optional)</label>
              <input type="text" id="company" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g., Tech Corp" />
            </div>
            <div>
              <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">Interview Language</label>
              <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
                <option>Mandarin</option>
              </select>
            </div>
          </div>
          
          <p className="text-sm text-gray-600 mb-6">The AI will tailor behavioral and technical questions based on your job role. The interview will be conducted in {language}.</p>

          <button onClick={startInterview} disabled={!candidateName || !jobRole} className="w-full bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition duration-300 disabled:bg-indigo-300 disabled:cursor-not-allowed">
            Start Interview
          </button>
        </div>
      </motion.div>
    </div>
  );

  const renderContent = () => {
    if (interviewStarted) {
      if (selectedMode === 'Chat-Based') {
        return renderTextBasedInterview();
      }
      if (selectedMode === 'Verbal') {
        return <VerbalInterview 
          candidateName={candidateName} 
          jobRole={jobRole}
          onInterviewEnd={handleResetInterview}
        />;
      }
      if (selectedMode === 'Realistic Virtual Interview') {
        return <VirtualInterviewInterface
          candidateName={candidateName}
          jobRole={jobRole}
          company={company}
          selectedLanguage={language}
          isEmbedded={true}
        />;
      }
    }
    
    if (configurationScreenVisible) {
      return renderConfigurationScreen();
    }
    
    if (selectedMode) {
      return renderConfigurationScreen();
    }
    
    return renderModeSelection();
  };

  const renderTextBasedInterview = () => (
    <div className="flex-1 flex flex-col bg-gray-100 p-4">
      <div className="flex justify-between items-center mb-4 pb-2 border-b-2 border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Chat-Based Interview</h2>
        <div className="flex items-center space-x-4">
          <span className="text-lg font-semibold text-gray-700">{formatTime(timeElapsed)}</span>
          <button onClick={handleResetInterview} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">End Interview</button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-4 p-4 bg-white rounded-lg shadow-inner">
        <div className="space-y-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex items-end space-x-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold flex-shrink-0">AI</div>}
              <div className={`px-4 py-2 rounded-lg max-w-lg ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>{msg.text}</div>
            </motion.div>
          ))}
          {isTyping && (
            <div className="flex items-end space-x-2 justify-start">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold flex-shrink-0">AI</div>
              <div className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800"><div className="typing-indicator"><span /><span /><span /></div></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-md">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-4">
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            placeholder="Type your answer here..."
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            disabled={isTyping || currentQuestion >= interviewQuestions.length}
          />
          <button type="submit" className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition" disabled={isTyping || !currentInput.trim() || currentQuestion >= interviewQuestions.length}>Send</button>
        </form>
        {suggestedReplies.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestedReplies.map(reply => (
              <button key={reply.id} onClick={() => handleSuggestedReply(reply.text)} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm hover:bg-gray-200 transition">{reply.text}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      {renderContent()}
    </div>
  );
};

export default InterviewSimulator;