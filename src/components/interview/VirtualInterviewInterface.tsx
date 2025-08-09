import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, MicOff, Settings, Clock, Users, MessageCircle, Volume2, VolumeX, Brain, Loader, PhoneOff, Pause } from 'lucide-react';
import { Room, RemoteTrack, RemoteTrackPublication, RemoteParticipant, RemoteVideoTrack } from 'livekit-client';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType } from '@heygen/streaming-avatar';

// Type declaration for AudioContext
declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

// API Configuration
const HEYGEN_API_KEY = import.meta.env.VITE_HEYGEN_API_KEY;
const AVATAR_ID = "Pedro_Chair_Sitting_public";
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

interface VirtualInterviewInterfaceProps {
  selectedLanguage?: string;
  isEmbedded?: boolean; // Add a flag to detect if component is embedded in InterviewSimulator
  candidateName?: string;
  jobRole?: string;
  company?: string;
}

// Define types for conversation history
interface ConversationEntry {
  role: 'user' | 'interviewer';
  content: string;
  timestamp: string;
}

// Define HeyGen session type
interface HeyGenSession {
  session_id?: string;
  stream_url?: string;
  demo?: boolean;
}

const VirtualInterviewInterface: React.FC<VirtualInterviewInterfaceProps> = ({ 
  selectedLanguage: initialLanguage = 'English',
  isEmbedded = true, // Default to true to fix the current issues
  candidateName = 'Candidate',
  jobRole = 'the position',
  company = 'the company'
}) => {
  const [isInterviewStarted, setIsInterviewStarted] = useState(true); // Auto-start interview
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [timeLeft, setTimeLeft] = useState(599); // 9:59 in seconds
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false); // Start unmuted for better user experience
  const [isPaused, setIsPaused] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationEntry[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userTranscript, setUserTranscript] = useState('');
  const userTranscriptRef = useRef(''); // Ref to hold the latest transcript for timeouts
  const [isProcessingResponse, setIsProcessingResponse] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null); // Use this as the source of truth
  const videoRef = useRef<HTMLVideoElement>(null);
  const [heigenSession, setHeigenSession] = useState<HeyGenSession | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const silenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const streamingAvatarRef = useRef<StreamingAvatar | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const didInitialize = useRef(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Centralized logger for debugging
  const logStep = (step: string, ...details: any[]) => {
    console.log(`[REAL-TIME-DEBUG] ${step}`, ...details);
  };

  // Enhanced interview questions with context
  const interviewContext: Record<string, {
    introduction: (name: string, role: string) => string;
    questions: string[];
    followUpPrompts: string[];
  }> = {
    'English': {
      introduction: (name, role) => `Hello ${name}! I'm your AI interviewer. I'll be conducting a comprehensive interview for the ${role} role to assess your skills and experience. Please speak clearly and take your time with your responses.`,
      questions: [
        "Let's start with the basics - please tell me about yourself and your professional background.",
        "What are your key strengths and how do they align with your career goals?",
        "Can you describe a challenging project you've worked on and how you overcame obstacles?",
        "How do you handle pressure and tight deadlines in your work?",
        "What motivates you in your professional life, and where do you see yourself in the next five years?"
      ],
      followUpPrompts: [
        "Can you provide more specific examples?",
        "How did that experience change your approach?",
        "What would you do differently if faced with a similar situation?",
        "Can you elaborate on the results you achieved?"
      ]
    },
    'Spanish': {
      introduction: (name, role) => `¡Hola ${name}! Soy su entrevistador de IA. Conduciré una entrevista integral para el puesto de ${role} para evaluar sus habilidades y experiencia.`,
      questions: [
        "Comencemos con lo básico: hábleme de usted y su experiencia profesional.",
        "¿Cuáles son sus principales fortalezas y cómo se alinean con sus objetivos profesionales?",
        "¿Puede describir un proyecto desafiante en el que haya trabajado y cómo superó los obstáculos?",
        "¿Cómo maneja la presión y los plazos ajustados en su trabajo?",
        "¿Qué lo motiva en su vida profesional y dónde se ve en los próximos cinco años?"
      ],
      followUpPrompts: [
        "¿Puede proporcionar ejemplos más específicos?",
        "¿Cómo cambió esa experiencia su enfoque?",
        "¿Qué haría diferente si se enfrentara a una situación similar?",
        "¿Puede elaborar sobre los resultados que logró?"
      ]
    }
  };

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' }
  ];

  // Initialize Speech Recognition
  const initializeSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      if (SpeechRecognitionAPI) {
        speechRecognitionRef.current = new SpeechRecognitionAPI();
        
        if (speechRecognitionRef.current) {
          speechRecognitionRef.current.continuous = true;
          speechRecognitionRef.current.interimResults = true;
          speechRecognitionRef.current.lang = selectedLanguage === 'English' ? 'en-US' : 
                                           selectedLanguage === 'Spanish' ? 'es-ES' : 'en-US';

          speechRecognitionRef.current.onstart = () => {
            logStep("[STEP 1.1] Speech Recognition: Service started.");
          };

          speechRecognitionRef.current.onresult = (event: any) => {
            logStep("[STEP 1.2] Speech Recognition: Result received.");
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
              const transcript = event.results[i][0].transcript;
              if (event.results[i].isFinal) {
                finalTranscript += transcript;
              } else {
                interimTranscript += transcript;
              }
            }
            
            // Update UI with interim transcript for better feedback
            // setUserTranscript(userTranscript + interimTranscript); 

            if (finalTranscript) {
              logStep("[STEP 1.3] Speech-to-Text: Final transcript created.", `"${finalTranscript}"`);
              const newTranscript = userTranscriptRef.current + finalTranscript;
              userTranscriptRef.current = newTranscript;

              // Once we have a final transcript, update the state and reset the silence timer
              setUserTranscript(newTranscript);
              resetSilenceTimeout();
            }
          };

          speechRecognitionRef.current.onerror = (event: any) => {
            logStep("[STEP 1.ERROR] Speech Recognition: An error occurred.", event.error);
          };

          speechRecognitionRef.current.onend = () => {
            logStep("[STEP 1.4] Speech Recognition: Service ended.");
            // The speech recognition service has a tendency to stop.
            // If we are still in a recording state, restart it.
            if (isRecording && !isMuted && speechRecognitionRef.current) {
              try {
                speechRecognitionRef.current.start();
              } catch (e) {
                console.warn("Speech recognition restart failed, possibly because it was already stopped intentionally.", e)
              }
            }
          };
        }
      }
    }
  };

  // Reset silence timeout
  const resetSilenceTimeout = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    
    silenceTimeoutRef.current = setTimeout(() => {
      const transcriptToProcess = userTranscriptRef.current.trim();
      if (transcriptToProcess) {
        logStep("[STEP 1.5] Silence Detected: Processing transcript.");
        processUserResponse(transcriptToProcess);
        setUserTranscript(''); // Clear transcript after processing
        userTranscriptRef.current = '';
      }
    }, 2000); // Process response after 2 seconds of silence
  };

  // Process user response with Gemini AI
  const processUserResponse = async (transcript: string) => {
    if (!transcript.trim() || isProcessingResponse) return;
    
    logStep("[STEP 2.1] Gemini AI: Preparing to send transcript.", `"${transcript}"`);
    stopRecording(); // Stop listening while processing
    setIsProcessingResponse(true);
    
    try {
      // Add user response to conversation history
      const newConversation = [...conversationHistory, {
        role: 'user' as const,
        content: transcript,
        timestamp: new Date().toISOString()
      }];
      
      setConversationHistory(newConversation);

      // Prepare context for Gemini
      const context = interviewContext[selectedLanguage] || interviewContext['English'];
      const conversationContext = newConversation.map(msg => 
        `${msg.role}: ${msg.content}`
      ).join('\n');

      // Generate next question using Gemini
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an AI interviewer conducting a professional job interview in ${selectedLanguage}. 

Current conversation:
${conversationContext}

Based on the candidate's response: "${transcript}"

Please generate an appropriate follow-up question or next interview question. Consider:
1. The candidate's response quality and depth
2. Areas that need clarification or expansion
3. Natural conversation flow
4. Professional interview standards

Respond with only the question, no additional commentary. Keep it professional and engaging.

If this is early in the interview, ask fundamental questions about their background.
If they've answered well, progress to more complex scenario-based questions.
If their answer was brief or unclear, ask for clarification or examples.`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.8,
            maxOutputTokens: 200,
          }
        })
      });

      const data = await response.json();
      logStep("[STEP 2.2] Gemini AI: Raw response received.", data);
      const aiQuestion = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (aiQuestion) {
        logStep("[STEP 2.3] Gemini AI: Parsed response.", `"${aiQuestion}"`);
        // Add AI question to conversation
        const updatedConversation = [...newConversation, {
          role: 'interviewer' as const,
          content: aiQuestion,
          timestamp: new Date().toISOString()
        }];
        
        setConversationHistory(updatedConversation);
        setCurrentQuestion(aiQuestion);
        
        // Send to HeyGen avatar
        await sendMessageToAvatar(aiQuestion);
      }
      
    } catch (error) {
      logStep("[STEP 2.ERROR] Gemini AI: Error processing response.", error);
      // Fallback to predefined questions
      const context = interviewContext[selectedLanguage] || interviewContext['English'];
      const nextQuestion = context.questions[Math.min(currentQuestionIndex + 1, context.questions.length - 1)];
      setCurrentQuestion(nextQuestion);
      await sendMessageToAvatar(nextQuestion);
    } finally {
      setIsProcessingResponse(false);
    }
  };

  const startRecording = async () => {
    if (isRecording || !audioStreamRef.current) {
        logStep("[DEBUG] startRecording call ignored. isRecording:", isRecording, "audioStreamRef.current:", !!audioStreamRef.current);
        return;
    }

    logStep("[STEP 1.0] Speech Recognition: Attempting to start recording...");
    initializeSpeechRecognition(); // Ensure a fresh instance every time

    try {
      // Set up audio level monitoring
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(audioStreamRef.current);
      source.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      
      // Monitor audio levels
      const updateAudioLevel = () => {
        if (analyserRef.current && !isMuted) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          setAudioLevel(average);
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      updateAudioLevel();

      setIsRecording(true);
      setIsListening(true);
      
      // Start speech recognition
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.start();
        } catch (e) {
          console.warn("Speech recognition could not start, possibly already running.", e);
        }
      }
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check your permissions and try again.');
    }
  };

  // Stop microphone recording
  const stopRecording = () => {
    logStep("[DEBUG] stopRecording called.");
    // Stop speech recognition
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
    }
    
    // Clear timeouts
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    setIsRecording(false);
    setIsListening(false);
    setAudioLevel(0);
  };

  // Mute/unmute recording
  const muteRecording = () => {
    if (audioStreamRef.current) {
      audioStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = false;
      });
    }
    setIsListening(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const unmuteRecording = () => {
    if (audioStreamRef.current) {
      audioStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = true;
      });
    }
    setIsListening(true);
    
    // Restart audio level monitoring
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const updateAudioLevel = () => {
        if (analyserRef.current && !isMuted) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          setAudioLevel(average);
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      updateAudioLevel();
    }
  };

  const getHeygenAccessToken = async () => {
    const response = await fetch('https://api.heygen.com/v1/streaming.create_token', {
      method: 'POST',
      headers: {
        'X-Api-Key': HEYGEN_API_KEY,
        'Content-Type': 'application/json',
      },
    });
    const data = await response.json();
    console.log('Heygen token response:', data); // Debug log
    if (!response.ok || !data.data?.token) {
      throw new Error(data.message || 'Failed to get Heygen access token');
    }
    return data.data.token;
  };

  const initializeHeyGen = (): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        setConnectionStatus('connecting');
        try {
          const accessToken = await getHeygenAccessToken();
          const streamingAvatar = new StreamingAvatar({ token: accessToken });
          streamingAvatarRef.current = streamingAvatar;

          streamingAvatar.on(StreamingEvents.STREAM_READY, (event: any) => {
            logStep("[DEBUG] Stream is ready", event.detail);
            setMediaStream(event.detail);
            setConnectionStatus('connected');
          });
          
          streamingAvatar.on(StreamingEvents.AVATAR_START_TALKING, () => {
            setIsAvatarSpeaking(true);
            stopRecording(); // Stop listening when avatar speaks
          });
    
          streamingAvatar.on(StreamingEvents.AVATAR_STOP_TALKING, () => {
            setIsAvatarSpeaking(false);
            if (!isProcessingResponse) {
              startRecording(); // Start listening when avatar stops
            }
          });
          
          streamingAvatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
            setConnectionStatus('disconnected');
            stopRecording();
          });

          try {
            const sessionInfo = await streamingAvatar.createStartAvatar({
              quality: AvatarQuality.Low,
              avatarName: AVATAR_ID,
            });
            logStep("[DEBUG] Heygen session created", sessionInfo);
            resolve();
          } catch (e: any) {
            logStep("[ERROR] Error starting Heygen avatar session.", e);
            if (e.name === 'APIError' && e.responseText?.includes('quota_not_enough')) {
              alert('Your HeyGen free trial credits have been exhausted. Please upgrade your plan or wait for them to refresh to continue using the virtual interview feature.');
            } else if (e.response) {
              try {
                const errorData = await e.response.json();
                logStep("[ERROR] Heygen API Error Response:", errorData);
              } catch (jsonError) {
                logStep("[ERROR] Failed to parse error response from Heygen");
              }
            }
            reject(e);
          }
        } catch (error: any) {
          logStep("[ERROR] Error initializing HeyGen.", error);
          if (error.name === 'APIError' && error.responseText?.includes('quota_not_enough')) {
            alert('Your HeyGen free trial credits have been exhausted. Please upgrade your plan or wait for them to refresh to continue using the virtual interview feature.');
          } else if (error.response) {
              try {
                const errorData = await error.response.json();
                logStep("[ERROR] Heygen API Error Response:", errorData);
              } catch (jsonError) {
                logStep("[ERROR] Failed to parse error response from Heygen");
              }
          }
          setConnectionStatus('error');
          reject(error);
        }
    });
  };

  // Effect to attach the stream to the video element when it's ready
  useEffect(() => {
    if (mediaStream && videoRef.current) {
      const videoNode = videoRef.current;
      videoNode.srcObject = mediaStream;
      videoNode.muted = false; // Ensure video is not muted
      
      videoNode.onloadedmetadata = () => {
        videoNode.play().catch(e => console.error('Error playing video stream:', e));
      };
    }
  }, [mediaStream]);

  const sendMessageToAvatar = async (message: string) => {
    if (streamingAvatarRef.current) {
      logStep("[STEP 3.1] Heygen TTS: Sending text to avatar for speech.", `"${message}"`);
      try {
        await streamingAvatarRef.current.speak({
          text: message,
          task_type: TaskType.REPEAT,
        });
      } catch (err) {
        logStep("[STEP 3.ERROR] Heygen TTS: Failed to send message.", err);
        console.error('Error sending message to avatar:', err);
      }
    } else {
      logStep("[STEP 3.WARN] Heygen TTS: Skipped sending message (instance not ready).");
      setCurrentQuestion(message);
    }
  };

  const startInterview = async () => {
    logStep("[STEP 0.1] Interview Start: Requesting microphone permission.");
    // Get microphone permission up front
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      audioStreamRef.current = stream;
      // Ensure the video is not muted
      if (videoRef.current) {
        videoRef.current.muted = false;
      }
    } catch (error) {
      logStep('FATAL: Could not get microphone permission.', error);
      alert('Microphone access is required for the interview. Please allow access and refresh the page.');
      return; // Stop the interview process if permission is denied
    }

    logStep("[STEP 0.2] Mic Permission: Granted. Initializing HeyGen.");
    try {
        await initializeHeyGen();
        logStep("[STEP 0.3] HeyGen Initialized. Sending first message.");

        // Start with introduction and first question
        const context = interviewContext[selectedLanguage] || interviewContext['English'];
        const introduction = context.introduction(candidateName, jobRole);
        const firstQuestion = context.questions[0];
        
        await sendMessageToAvatar(`${introduction} ${firstQuestion}`);
        setCurrentQuestion(firstQuestion);
        setCurrentQuestionIndex(0);
        
        setConversationHistory([{
          role: 'interviewer',
          content: firstQuestion,
          timestamp: new Date().toISOString()
        }]);

    } catch (error) {
        logStep("[FATAL] Could not initialize interview.", error);
        setConnectionStatus('error');
    }
  };

  const endInterview = () => {
    stopRecording();
    
    // Fully stop and release the master audio stream
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
    }

    if (streamingAvatarRef.current) {
      streamingAvatarRef.current.stopAvatar();
      streamingAvatarRef.current = null;
    }
    setIsInterviewStarted(false);
    setCurrentQuestion('');
    setConnectionStatus('disconnected');
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsPaused(false);
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    
    if (newMutedState) {
      // Muting: also stop speech recognition
      if (speechRecognitionRef.current && isRecording) {
        speechRecognitionRef.current.stop();
      }
      muteRecording();
    } else {
      // Unmuting: also restart speech recognition
      unmuteRecording();
      if (speechRecognitionRef.current && isRecording) {
         try {
          speechRecognitionRef.current.start();
        } catch(e) {
          logStep("[DEBUG] Could not restart speech recognition on unmute", e);
        }
      }
    }
  };

  const toggleVideo = () => {
    setIsVideoOff(!isVideoOff);
  };

  const togglePause = () => {
    setIsPaused(prevPaused => {
      const isNowPaused = !prevPaused;
      if (isNowPaused) {
        // Stop listening when paused
        if (speechRecognitionRef.current && isRecording) {
          speechRecognitionRef.current.stop();
        }
      } else {
        // Resume listening if un-pausing, not muted, and was recording
        if (speechRecognitionRef.current && isRecording && !isMuted) {
          try {
            speechRecognitionRef.current.start();
          } catch(e) {
            logStep("[DEBUG] Could not restart speech recognition on unpause", e);
          }
        }
      }
      return isNowPaused;
    });
  };

  const toggleSpeaker = () => {
    if (videoRef.current) {
      const currentMutedState = videoRef.current.muted;
      videoRef.current.muted = !currentMutedState;
      setIsSpeakerMuted(!currentMutedState);
    }
  };

  // Timer effect
  useEffect(() => {
    if (!isInterviewStarted || isPaused) {
      return; // The interval will be cleared by the cleanup function or when un-paused
    }
  
    timerRef.current = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          endInterview();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isInterviewStarted, isPaused]);

  // Start the interview automatically when component mounts
  useEffect(() => {
    if (isInterviewStarted && !didInitialize.current) {
      didInitialize.current = true;
      startInterview();
    }
  }, [isInterviewStarted]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      endInterview();
    };
  }, []);

  return (
    <div className={`${isEmbedded ? 'h-full' : 'min-h-screen'} flex flex-col`}>
      {/* Only show header if not embedded */}
      {!isEmbedded && (
        <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="text-gray-800 font-semibold">Virtual Interview - {selectedLanguage}</div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-blue-50 px-4 py-2 rounded-lg">
              <div className="text-sm text-gray-600 mr-2">Question</div>
              <div className="text-blue-600 font-medium">0/7</div>
            </div>
            <div className="bg-gray-100 px-4 py-2 rounded-lg text-gray-700 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-gray-500" />
              <span className="font-medium">{formatTime(timeLeft)}</span>
            </div>
            <button
              onClick={endInterview}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              End Interview
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 relative bg-gradient-to-b from-blue-400 to-blue-500 overflow-hidden">
          {/* Avatar Video */}
          {mediaStream ? (
            <video
              ref={videoRef}
              className="w-full h-full object-cover transform scale-[1.15]"
              autoPlay
              playsInline
              // Not muted by default for better user experience
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
              <div className="text-center text-white">
                {connectionStatus === 'connecting' && <Loader className="w-16 h-16 animate-spin mb-4" />}
                <p className="text-lg font-medium">
                  {connectionStatus === 'connecting' && 'Connecting to AI Interviewer...'}
                  {connectionStatus === 'error' && 'Connection failed. Please refresh.'}
                  {connectionStatus === 'disconnected' && 'Disconnected.'}
                </p>
              </div>
            </div>
          )}

          {/* Current Question Display */}
          {currentQuestion && (
            <div className="absolute bottom-16 left-4 right-4 bg-white bg-opacity-90 text-gray-800 p-3 rounded-lg shadow-lg border border-gray-200">
              <div className="flex items-start space-x-3">
                <MessageCircle className="w-5 h-5 mt-1 text-blue-500 flex-shrink-0" />
                <div>
                  <div className="text-sm font-medium text-blue-600 mb-1">Interviewer:</div>
                  <div className="text-sm line-clamp-3">{currentQuestion}</div>
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-3">
            <button
              onClick={toggleMute}
              className={`p-2.5 rounded-full transition-colors relative ${
                isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'
              } text-white shadow-md`}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {/* Audio level indicator */}
              {!isMuted && isRecording && (
                <div className="absolute -top-1 -right-1">
                  <div 
                    className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"
                    style={{ 
                      opacity: Math.min(audioLevel / 50, 1),
                      transform: `scale(${1 + (audioLevel / 100)})` 
                    }}
                  />
                </div>
              )}
            </button>
            
            <button
              onClick={toggleSpeaker}
              className={`p-2.5 rounded-full transition-colors shadow-md ${
                isSpeakerMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {isSpeakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            
            <button
              onClick={togglePause}
              className={`p-2.5 rounded-full transition-colors shadow-md ${
                isPaused ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              <Pause className="w-5 h-5" />
            </button>

            <button
              onClick={endInterview}
              className="p-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors shadow-md"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Side Panel */}
        <div className="w-72 bg-white border-l border-gray-200 text-gray-800 p-3 overflow-y-auto">
          <h3 className="text-md font-semibold mb-3">Interview Progress</h3>
          
          <div className="space-y-3">
            <div className="bg-gray-100 p-2.5 rounded-lg border border-gray-200">
              <div className="text-xs text-gray-700 mb-1 font-medium">Microphone Status</div>
              <div className={`font-medium flex items-center space-x-2 ${
                isMuted ? 'text-red-600' : isRecording ? 'text-green-600' : 'text-yellow-600'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  isMuted ? 'bg-red-500' : isRecording ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
                }`} />
                <span className="text-sm">
                  {isMuted ? 'Muted' : isRecording ? (isListening ? 'Listening...' : 'Recording') : 'Standby'}
                </span>
              </div>
              <div className="mt-1.5" style={{ visibility: isRecording && !isMuted ? 'visible' : 'hidden' }}>
                <div className="text-xs text-gray-600 mb-1">Audio Level</div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div 
                    className="bg-green-500 h-1.5 rounded-full transition-all duration-100"
                    style={{ width: `${Math.min((audioLevel / 50) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-100 p-2.5 rounded-lg border border-gray-200">
              <div className="text-xs text-gray-700 mb-1 font-medium">Interview Status</div>
              <div className="text-green-600 font-medium text-sm">
                {isProcessingResponse ? 'Thinking...' : isAvatarSpeaking ? 'Interviewer Speaking...' : isListening ? 'Your turn to speak' : 'Ready'}
              </div>
            </div>
            
            <div className="bg-gray-100 p-2.5 rounded-lg border border-gray-200">
              <div className="text-xs text-gray-700 mb-1 font-medium">Language</div>
              <div className="font-medium text-sm">{selectedLanguage}</div>
            </div>
            
            <div className="bg-gray-100 p-2.5 rounded-lg border border-gray-200">
              <div className="text-xs text-gray-700 mb-1.5 font-medium">Tips</div>
              <ul className="text-xs space-y-1 text-gray-700">
                <li>• Speak clearly and at a moderate pace</li>
                <li>• Maintain eye contact with the camera</li>
                <li>• Take your time to think before answering</li>
                <li>• Use specific examples when possible</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualInterviewInterface; 