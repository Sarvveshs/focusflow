import { useState, useEffect, useRef } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { toast } from 'sonner';

// Extend Window interface for speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface VoiceCommandsState {
  isListening: boolean;
  lastCommand: string;
  isSupported: boolean;
}

export function useVoiceCommands() {
  const [state, setState] = useState<VoiceCommandsState>({
    isListening: false,
    lastCommand: '',
    isSupported: false
  });

  const recognitionRef = useRef<any>(null);
  const createTask = useMutation(api.tasks.createTask);
  const startFocusSession = useMutation(api.focus.startFocusSession);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setState(prev => ({ ...prev, isSupported: true }));
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const command = event.results[0][0].transcript.toLowerCase();
        setState(prev => ({ ...prev, lastCommand: command }));
        processCommand(command);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setState(prev => ({ ...prev, isListening: false }));
      };

      recognition.onend = () => {
        setState(prev => ({ ...prev, isListening: false }));
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const processCommand = async (command: string) => {
    try {
      if (command.includes('start pomodoro')) {
        await startFocusSession({
          type: 'pomodoro',
          plannedDuration: 25
        });
        speak('Starting 25-minute pomodoro session');
        toast.success('Pomodoro session started!');
      } else if (command.includes('start focus mode')) {
        await startFocusSession({
          type: 'deep_work',
          plannedDuration: 50
        });
        speak('Starting deep work session');
        toast.success('Focus mode activated!');
      } else if (command.includes('add task')) {
        const taskTitle = command.replace('add task', '').trim() || 'New voice task';
        await createTask({
          title: taskTitle,
          priority: 'medium'
        });
        speak(`Task "${taskTitle}" added`);
        toast.success('Task created!');
      } else if (command.includes('help')) {
        speak('Available commands: Start pomodoro, Start focus mode, Add task, Help');
      } else {
        speak('Command not recognized. Say "help" for available commands.');
      }
    } catch (error) {
      toast.error('Failed to process voice command');
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && state.isSupported) {
      setState(prev => ({ ...prev, isListening: true }));
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setState(prev => ({ ...prev, isListening: false }));
    }
  };

  return {
    ...state,
    startListening,
    stopListening,
    speak
  };
}