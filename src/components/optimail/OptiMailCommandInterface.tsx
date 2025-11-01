'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SparklesIcon, 
  MoonIcon, 
  SunIcon,
  MicrophoneIcon,
  PaperAirplaneIcon,
  ChevronRightIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  UsersIcon,
  ArrowPathIcon,
  ClockIcon,
  EyeIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

// Import contexts
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/TranslationContext';

// Types
interface SpeechRecognitionEvent {
  resultIndex: number;
  results: Array<{
    isFinal: boolean;
    [index: number]: { transcript: string };
  }>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart?: (() => void) | null;
  onresult?: ((event: SpeechRecognitionEvent) => void) | null;
  onend?: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface ExtractData {
  ask?: string;
  constraints?: string[];
  people?: Array<{ name?: string; email?: string }>;
  topics?: string[];
}

interface DraftOption {
  id: string;
  label: string;
  body: string;
  subject?: string;
  tone: string;
  confidence: number;
  wordCount: number;
}

interface TimeSlot {
  id: string;
  time: string;
  date: string;
  available: boolean;
  duration?: string;
}

interface Template {
  id: string;
  name: string;
  category: string;
  content: string;
  variables: string[];
}

interface ThreadSummary {
  participants: string[];
  keyPoints: string[];
  urgency: 'low' | 'medium' | 'high';
  nextActions: string[];
  sentiment: string;
}

const OptiMailCommandInterface: React.FC = () => {
  const { user } = useAuth();
  const { locale } = useTranslation();

  // Core state
  const [darkMode, setDarkMode] = useState(true);
  const [commandInput, setCommandInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // UI state
  const [rightRailOpen, setRightRailOpen] = useState(true);
  const [activeRailTab, setActiveRailTab] = useState<'summary' | 'calendar' | 'templates' | 'handoffs'>('summary');
  
  // Live Preview Panel state
  const [selectedDraft, setSelectedDraft] = useState(0);
  const [drafts, setDrafts] = useState<DraftOption[]>([]);
  
  // Action Strip state
  const [actionSuggestions, setActionSuggestions] = useState<Array<{
    id: string;
    label: string;
    icon: string;
    intent: string;
    urgency?: string;
  }>>([]);

  // Smart Rail content
  const [threadSummary, setThreadSummary] = useState<ThreadSummary | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [handoffs, setHandoffs] = useState<Array<{
    id: string;
    module: string;
    label: string;
    data: Record<string, unknown>;
  }>>([]);

  // Voice recognition
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Initialize voice recognition
  const initializeVoice = useCallback(() => {
    const win = window as typeof window & {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) return false;
    
    const sr = new SR();
    sr.lang = locale === 'en' ? 'en-US' : 'de-DE';
    sr.continuous = false;
    sr.interimResults = true;
    
    sr.onstart = () => setIsListening(true);
    sr.onresult = (e: SpeechRecognitionEvent) => {
      let transcript = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setCommandInput(transcript);
    };
    sr.onend = () => setIsListening(false);
    
    recognitionRef.current = sr;
    return true;
  }, [locale]);

  // Process command input
  const processCommand = useCallback(async () => {
    if (!commandInput.trim()) return;
    
    setIsProcessing(true);

    try {
      // Intent classification
      const intentResponse = await fetch('/api/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commandInput.trim() })
      });
      
      const intentData = await intentResponse.json();
      
      // Based on intent, generate appropriate content
      switch (intentData.intent) {
        case 'email_draft': {
          const extractResponse = await fetch('/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: commandInput.trim() })
          });
          
          const extractData: ExtractData = await extractResponse.json();
          
          const draftOptions: DraftOption[] = [
            {
              id: 'best',
              label: 'Professional',
              body: generateDraft(extractData, 'professional'),
              subject: generateSubject(extractData),
              tone: 'professional',
              confidence: 0.95,
              wordCount: 120
            },
            {
              id: 'alt1', 
              label: 'Friendly',
              body: generateDraft(extractData, 'friendly'),
              subject: generateSubject(extractData),
              tone: 'friendly',
              confidence: 0.88,
              wordCount: 105
            },
            {
              id: 'alt2',
              label: 'Brief',
              body: generateDraft(extractData, 'brief'),
              subject: generateSubject(extractData),
              tone: 'brief',
              confidence: 0.82,
              wordCount: 75
            }
          ];
          
          setDrafts(draftOptions);
          setSelectedDraft(0);
          
          setActionSuggestions([
            { id: 'send-now', label: 'Send Now', icon: '🚀', intent: 'send' },
            { id: 'schedule', label: 'Schedule', icon: '⏰', intent: 'schedule' },
            { id: 'save-draft', label: 'Save Draft', icon: '💾', intent: 'save' },
            { id: 'add-cc', label: 'Add CC', icon: '👥', intent: 'add_recipients' }
          ]);
          
          break;
        }
        
        case 'calendar_management': {
          const slots: TimeSlot[] = [
            { id: '1', time: '10:00 AM', date: 'Tomorrow', available: true, duration: '30 min' },
            { id: '2', time: '2:00 PM', date: 'Tomorrow', available: true, duration: '30 min' },
            { id: '3', time: '4:00 PM', date: 'Tomorrow', available: false, duration: '30 min' }
          ];
          
          setTimeSlots(slots);
          setActiveRailTab('calendar');
          setActionSuggestions([
            { id: 'propose-times', label: 'Propose Times', icon: '📅', intent: 'propose' },
            { id: 'check-avail', label: 'Check Availability', icon: '🔍', intent: 'check' }
          ]);
          
          break;
        }
        
        default: {
          setActionSuggestions([
            { id: 'draft-email', label: 'Draft Email', icon: '✉️', intent: 'draft' },
            { id: 'schedule-meeting', label: 'Schedule Meeting', icon: '📅', intent: 'schedule' },
            { id: 'summarize', label: 'Summarize', icon: '📝', intent: 'summarize' }
          ]);
        }
      }
      
      if (commandInput.length > 100) {
        setThreadSummary({
          participants: ['You', 'John Smith'],
          keyPoints: ['Meeting request', 'Q3 planning', 'Budget discussion'],
          urgency: 'medium',
          nextActions: ['Schedule follow-up', 'Send agenda'],
          sentiment: 'Professional'
        });
        setActiveRailTab('summary');
      }
      
    } catch (error) {
      console.error('Command processing error:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [commandInput]);

  const generateDraft = useCallback((extractData: ExtractData, tone: string): string => {
    const templates = {
      professional: `Dear ${extractData.people?.[0]?.name || 'Colleague'},

I hope this email finds you well. ${extractData.ask || 'I am writing to discuss our upcoming meeting.'} 

${extractData.constraints?.map((c: string) => `• ${c}`).join('\n') || ''}

Please let me know your availability for the proposed times. I look forward to our discussion.

Best regards,
${user?.email?.split('@')[0] || 'Your Name'}`,

      friendly: `Hi ${extractData.people?.[0]?.name || 'there'}!

Hope you're doing well! ${extractData.ask || 'Wanted to reach out about our meeting.'}

${extractData.constraints?.length ? 'A few things to keep in mind:\n' + extractData.constraints.map((c: string) => `• ${c}`).join('\n') : ''}

Let me know what works best for you!

Thanks,
${user?.email?.split('@')[0] || 'Your Name'}`,

      brief: `Hi ${extractData.people?.[0]?.name || 'there'},

${extractData.ask || 'Quick question about our meeting.'}

${extractData.constraints?.[0] || 'Please confirm your availability.'}

Thanks!
${user?.email?.split('@')[0] || 'Your Name'}`
    };
    
    return templates[tone as keyof typeof templates] || templates.professional;
  }, [user]);

  const generateSubject = useCallback((extractData: ExtractData): string => {
    if (extractData.topics && extractData.topics.length > 0) {
      return `Re: ${extractData.topics[0]}`;
    }
    return 'Meeting Request';
  }, []);

  const toggleVoiceInput = useCallback(() => {
    if (!recognitionRef.current && !initializeVoice()) {
      console.warn('Speech recognition not supported');
      return;
    }
    
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  }, [isListening, initializeVoice]);

  useEffect(() => {
    setTemplates([
      {
        id: 'interview-invite',
        name: 'Interview Invitation',
        category: 'interview_scheduling',
        content: 'Thank you for your interest in the {{position}} role...',
        variables: ['position', 'candidate_name', 'date', 'time']
      },
      {
        id: 'follow-up',
        name: 'Follow-up',
        category: 'follow_up',
        content: 'Following up on our conversation from {{date}}...',
        variables: ['date', 'topic', 'next_steps']
      }
    ]);

    setHandoffs([
      { id: 'trip-planning', module: 'optitrip', label: 'Plan Business Trip', data: {} },
      { id: 'hiring', module: 'optihire', label: 'Schedule Interview', data: {} },
      { id: 'shopping', module: 'optishop', label: 'Order Supplies', data: {} }
    ]);
  }, []);

  return (
    <div className={`relative h-screen flex flex-col font-[Geist] transition-colors duration-300 ${
      darkMode ? 'bg-[#0D1B2A] text-gray-100' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* ... The rest of your JSX remains the same ... */}
      {/* Header, Live Preview, Right Rail, Command Bar */}
      {/* All previously defined JSX code */}
    </div>
  );
};

export default OptiMailCommandInterface;
