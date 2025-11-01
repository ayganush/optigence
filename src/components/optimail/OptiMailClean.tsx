'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MicrophoneIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import VoiceInput from '../VoiceInput';
import cohere from '../../../lib';
import type { EmailTone } from '../../types';

interface Message {
  id: string;
  type: 'user' | 'system' | 'suggestion' | 'cross-module';
  content: string;
  timestamp: Date;
  intent?: string;
  confidence?: number;
  module?: string;
  action?: string;
}

interface EmailContext {
  content: string;
  sender?: string;
  recipient?: string;
  subject?: string;
  timestamp?: Date;
  thread?: string[];
  userPreferences?: {
    tone: EmailTone;
    length: 'brief' | 'detailed' | 'comprehensive';
    language: string;
  };
}

const OptiMailInterface: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [emailContext, setEmailContext] = useState<EmailContext | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Cohere on mount
  useEffect(() => {
    cohereUtils.initializeCohere();
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (content: string, type: Message['type']) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    addMessage(input, 'user');
    setIsProcessing(true);

    try {
      const result = await cohereUtils.classifyIntent(input);

      // Example: Update email context based on input
      const newContext: EmailContext = {
        content: input,
        userPreferences: {
          tone: 'friendly',
          length: 'brief',
          language: 'en',
        },
      };
      setEmailContext(newContext);

      addMessage(result.suggestions?.join('\n') || 'No suggestions', 'system');
    } catch (err) {
      console.error(err);
      addMessage('Error processing input.', 'system');
    } finally {
      setIsProcessing(false);
      setInput('');
    }
  };

  const handleVoiceResult: VoiceInput['onResult'] = transcript => {
    setInput(transcript);
  };

  return (
    <div className="flex flex-col h-full p-4 bg-gray-50 dark:bg-gray-900">
      <div className="flex-1 overflow-y-auto mb-4">
        {messages.map(msg => (
          <div key={msg.id} className="my-2">
            <span className={`font-bold ${msg.type === 'user' ? 'text-blue-500' : 'text-green-500'}`}>
              {msg.type.toUpperCase()}:
            </span>{' '}
            {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-end gap-2">
        <VoiceInput
          onResult={handleVoiceResult}
          onStop={() => console.log('Voice stopped')}
        />
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          placeholder="Type your email here..."
          className="flex-1 p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-black dark:text-white resize-none"
        />
        <button
          onClick={handleSend}
          disabled={isProcessing}
          className="p-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          <PaperAirplaneIcon className="w-5 h-5 rotate-90" />
        </button>
      </div>
    </div>
  );
};

export default OptiMailInterface;
