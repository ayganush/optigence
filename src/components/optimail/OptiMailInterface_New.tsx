'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PaperAirplaneIcon,
  SparklesIcon,
  LanguageIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon
} from '@heroicons/react/24/outline';
import VoiceInput from '../VoiceInput';
import SuperficialAssistant from '../SuperficialAssistant';
import cohereUtils, { IntentClassificationResult } from '../../lib/cohere';

interface Message {
  id: string;
  type: 'user' | 'system' | 'suggestion';
  content: string;
  timestamp: Date;
  intent?: string;
  confidence?: number;
  actions?: string[];
}

const OptiMailInterface: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedIntent, setDetectedIntent] = useState<IntentClassificationResult | null>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [showSettings, setShowSettings] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cohereUtils.initializeCohere();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (content: string, type: 'user' | 'system' | 'suggestion', intent?: string, confidence?: number) => {
    setMessages(prev => [
      ...prev,
      { id: Date.now().toString(), type, content, timestamp: new Date(), intent, confidence }
    ]);
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }

    if (value.length > 10) {
      setIsProcessing(true);
      try {
        const result = await cohereUtils.classifyIntent(value);
        setDetectedIntent(result);
        setSuggestions(result.suggestions || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error(error);
      } finally {
        setIsProcessing(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setIsProcessing(true);
    addMessage(input, 'user');

    try {
      const result = await cohereUtils.classifyIntent(input);

      let response = '';
      switch (result.intent) {
        case 'reply': response = '✨ AI-powered reply generated!'; break;
        case 'calendar': response = '📅 Calendar integration activated.'; break;
        case 'translation': response = '🌍 Translation service ready.'; break;
        case 'travel': response = '✈️ Connecting to OptiTrip...'; break;
        case 'shopping': response = '🛍️ OptiShop integration activated...'; break;
        default: response = '🎯 How can I assist you further?';
      }

      addMessage(response, 'system', result.intent, result.confidence);
    } catch (error) {
      addMessage('❌ Error processing request.', 'system');
    }

    setInput('');
    setShowSuggestions(false);
    setIsProcessing(false);
  };

  const handleSuggestionClick = async (suggestion: string) => {
    setInput(suggestion);
    setShowSuggestions(false);
    await handleSend();
  };

  const handleVoiceInput = (transcript: string) => {
    setInput(transcript);
    setIsListening(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${darkMode ? 'bg-[#0D1B2A] text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Top Navigation */}
      <motion.div className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-lg border-b" initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.6 }}>
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#3B82F6] rounded-xl flex items-center justify-center">
              <SparklesIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">OptiMail</h2>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>AI-Powered Assistant</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <motion.button onClick={() => setCurrentLanguage(currentLanguage === 'en' ? 'fr' : 'en')} className="p-2 rounded-lg" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <LanguageIcon className="h-5 w-5" />
            </motion.button>
            <motion.button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              {darkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </motion.button>
            <motion.button onClick={() => setShowSettings(!showSettings)} className="p-2 rounded-lg" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Cog6ToothIcon className="h-5 w-5" />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Messages Area */}
      <div className="pt-24 pb-32 px-4 max-w-4xl mx-auto flex flex-col min-h-screen">
        <div className="flex-1">
          {messages.length === 0 ? (
            <motion.div className="text-center py-16">
              <motion.div className="w-24 h-24 bg-[#3B82F6] rounded-full flex items-center justify-center mx-auto mb-6" animate={{ boxShadow: ["0 0 0 0px rgba(59,130,246,0.7)", "0 0 0 20px rgba(59,130,246,0)"], scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                <SparklesIcon className="h-12 w-12 text-white" />
              </motion.div>
              <h2 className="text-3xl font-bold mb-4">Your Personal Email Assistant</h2>
              <p className={`text-lg mb-8 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Paste an email, speak a command, or describe what you need</p>
            </motion.div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {messages.map(msg => (
                <motion.div key={msg.id} className={`p-4 rounded-xl max-w-md ${msg.type === 'user' ? 'bg-[#3B82F6] text-white ml-auto' : darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <p className="text-sm">{msg.content}</p>
                  {msg.intent && <div className="mt-2 text-xs opacity-75">Intent: {msg.intent} ({Math.round((msg.confidence || 0) * 100)}%)</div>}
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Input Area */}
      <div className="fixed bottom-0 left-0 right-0 p-4 backdrop-blur-lg border-t flex items-end space-x-3 max-w-4xl mx-auto">
        <textarea ref={textareaRef} value={input} onChange={handleInputChange} onKeyPress={handleKeyPress} placeholder="Type your message..." className="flex-1 p-4 rounded-xl resize-none bg-gray-800 border border-gray-700 text-white" rows={1} style={{ minHeight: 60, maxHeight: 120 }} />
        <button onClick={handleSend} disabled={!input.trim() || isProcessing} className="p-4 rounded-full bg-[#3B82F6] hover:bg-blue-600">
          <PaperAirplaneIcon className="h-6 w-6 text-white" />
        </button>
        <VoiceInput
          isRecording={isListening}
          onRecordingChange={setIsListening}
          onTranscript={handleVoiceInput}
          isDarkMode={darkMode}
        />
        <SuperficialAssistant />
      </div>
    </div>
  );
};

export default OptiMailInterface;
