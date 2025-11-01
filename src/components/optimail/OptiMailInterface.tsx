'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MicrophoneIcon, 
  PaperAirplaneIcon, 
  SparklesIcon,
  CalendarIcon,
  ClockIcon,
  BellIcon,
  DocumentTextIcon,
  LanguageIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  DocumentDuplicateIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

import Header from '../Header';
import SuperficialAssistant from '../SuperficialAssistant';
import OptigenceLogo from '../OptigenceLogo';
import VoiceInput, { VoiceInputProps } from '../VoiceInput';
import SuggestionPopup, { SuggestionPopupProps } from '../SuggestionPopup';

// ======= Mock cohereUtils =======
export interface IntentClassificationResult {
  intent: string;
  confidence: number;
  suggestions: string[];
}

const cohereUtils = {
  initializeCohere: () => { console.log('Cohere initialized'); },
  classifyIntent: async (text: string): Promise<IntentClassificationResult> => ({
    intent: 'reply',
    confidence: 0.9,
    suggestions: ['Smart Reply', 'Auto-generate professional reply']
  }),
  classifyMultipleIntents: async (text: string): Promise<IntentClassificationResult[]> => [{
    intent: 'reply',
    confidence: 0.9,
    suggestions: ['Smart Reply', 'Auto-generate professional reply']
  }],
  detectEmailContext: (text: string): string[] => ['email'],
};
// ===================================

interface Message {
  id: string;
  type: 'user' | 'system' | 'suggestion';
  content: string;
  timestamp: Date;
  intent?: string;
  confidence?: number;
  actions?: string[];
}

interface NotificationProps {
  message: string;
  type: 'success' | 'info' | 'warning';
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: 'bg-green-900/20 border-green-600',
    info: 'bg-blue-900/20 border-blue-600',
    warning: 'bg-yellow-900/20 border-yellow-600',
  }[type];

  return (
    <motion.div
      className={`fixed top-20 right-4 p-4 rounded-lg border backdrop-blur-md z-50 ${bgColor}`}
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
    >
      <div className="flex items-center space-x-2">
        <BellIcon className="h-5 w-5 text-blue-400" />
        <span className="text-white text-sm">{message}</span>
      </div>
    </motion.div>
  );
};

const OptiMailInterface: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedIntent, setDetectedIntent] = useState<IntentClassificationResult | null>(null);
  const [emailContext, setEmailContext] = useState<string[]>([]);
  const [notification, setNotification] = useState<{message: string; type: 'success' | 'info' | 'warning'} | null>(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [showSettings, setShowSettings] = useState(false);
  const [quickActions, setQuickActions] = useState(['Reply', 'Summarize', 'Translate', 'Calendar']);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cohereApiKey = process.env.NEXT_PUBLIC_COHERE_API_KEY;
    if (cohereApiKey) {
      cohereUtils.initializeCohere();
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (content: string, type: 'user' | 'system' | 'suggestion', intent?: string, confidence?: number, actions?: string[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      intent,
      confidence,
      actions,
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const showNotification = (message: string, type: 'success' | 'info' | 'warning') => {
    setNotification({ message, type });
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }

    if (value.length > 15) {
      setIsProcessing(true);
      try {
        const contexts = cohereUtils.detectEmailContext(value);
        setEmailContext(contexts);

        const intentResult = await cohereUtils.classifyIntent(value);
        setDetectedIntent(intentResult);
        
        const contextSuggestions = getProactiveSuggestions(contexts, intentResult);
        setSuggestions(contextSuggestions);
        setShowSuggestions(contextSuggestions.length > 0 && intentResult.confidence > 0.3);

        if (intentResult.intent === 'calendar' && intentResult.confidence > 0.7) {
          setShowCalendar(true);
          setAvailableTimeSlots(['9:00 AM - 10:00 AM', '2:00 PM - 3:00 PM', '4:00 PM - 5:00 PM']);
        }
      } catch (error) {
        console.error('Error analyzing input:', error);
      } finally {
        setIsProcessing(false);
      }
    } else {
      setShowSuggestions(false);
      setDetectedIntent(null);
      setEmailContext([]);
      setShowCalendar(false);
    }
  };

  const getProactiveSuggestions = (contexts: string[], intentResult: IntentClassificationResult): string[] => {
    const suggestions: string[] = [...intentResult.suggestions];
    if (contexts.includes('email')) {
      suggestions.push('Auto-generate professional reply', 'Schedule follow-up reminder');
    }
    if (contexts.includes('meeting')) {
      suggestions.push('Check calendar availability', 'Send meeting agenda template');
    }
    if (contexts.includes('travel')) {
      suggestions.push('Connect with OptiTrip', 'Find best travel deals', 'Create travel itinerary');
    }
    if (contexts.includes('shopping')) {
      suggestions.push('Connect with OptiShop', 'Compare product prices', 'Find similar products');
    }
    if (contexts.includes('urgent')) {
      suggestions.unshift('Priority processing', 'Immediate response template');
    }
    return [...new Set(suggestions)].slice(0, 6);
  };

  const handleVoiceInput = async (transcript: string) => {
    setInput(transcript);
    setIsListening(false);
    addMessage(transcript, 'user');
    await processUserInput(transcript);
  };

  const handleVoiceToggle = () => setIsListening(prev => !prev);

  const handleSuggestionClick = async (suggestion: string) => {
    addMessage(`Processing: ${suggestion}`, 'system');
    setShowSuggestions(false);
    showNotification(`Executing ${suggestion}`, 'info');
  };

  const processUserInput = async (inputText: string) => {
    setIsProcessing(true);
    try {
      const intents = await cohereUtils.classifyMultipleIntents(inputText);
      for (const intent of intents) {
        addMessage(`Detected intent: ${intent.intent}`, 'system', intent.intent, intent.confidence);
      }
    } catch (error) {
      console.error('Error processing input:', error);
      addMessage('Error processing your request', 'system');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    addMessage(input.trim(), 'user');
    setInput('');
    setShowSuggestions(false);
    setDetectedIntent(null);
    setEmailContext([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    await processUserInput(input.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`min-h-screen font-['Geist',sans-serif] transition-colors duration-300 ${darkMode ? 'bg-[#0D1B2A] text-white' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <Notification
            message={notification.message}
            type={notification.type}
            onClose={() => setNotification(null)}
          />
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div className="pt-24 pb-8 px-4 max-w-4xl mx-auto flex flex-col min-h-screen">
        <div className="flex-1 mb-8 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <motion.div key={msg.id} className={`p-4 rounded-xl max-w-md ${msg.type==='user'?'bg-[#3B82F6] text-white ml-auto':'bg-gray-800 border border-gray-700'}`} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.3}}>
              <p className="text-sm">{msg.content}</p>
              {msg.intent && <div className="mt-1 text-xs opacity-75">Intent: {msg.intent} ({Math.round((msg.confidence||0)*100)}%)</div>}
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex items-end space-x-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            className="flex-1 p-3 rounded-xl bg-gray-900/50 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Type your message or use voice..."
            rows={1}
          />
          <motion.button onClick={handleVoiceToggle} className="p-3 bg-blue-600 rounded-full hover:bg-blue-700">
            <MicrophoneIcon className="h-5 w-5 text-white"/>
          </motion.button>
          <motion.button onClick={handleSend} className="p-3 bg-green-600 rounded-full hover:bg-green-700">
            <PaperAirplaneIcon className="h-5 w-5 text-white"/>
          </motion.button>
        </div>

        {/* Suggestions */}
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <SuggestionPopup
              suggestions={suggestions}
              onSelect={handleSuggestionClick}
              onClose={() => setShowSuggestions(false)}
            />
          )}
        </AnimatePresence>

        {/* Voice Input Component */}
        {isListening && (
          <VoiceInput
            onResult={handleVoiceInput}
            onStop={() => setIsListening(false)}
          />
        )}

        {/* Calendar */}
        {showCalendar && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="mt-4 p-4 bg-gray-800 rounded-lg">
            <h4 className="font-semibold mb-2">Available Time Slots</h4>
            <ul className="space-y-1">
              {availableTimeSlots.map((slot, idx) => (
                <li key={idx} className="p-2 bg-gray-700 rounded hover:bg-gray-600 cursor-pointer">{slot}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default OptiMailInterface;
