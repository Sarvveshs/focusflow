import { useState, useEffect, useCallback } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { toast } from 'sonner';

interface VoiceCommand {
  command: string;
  action: () => void;
  description: string;
}

export function useVoiceCommands() {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [transcript, setTranscript] = useState('');
  
  const createTask = useMutation(api.tasks.createTask);
  const startFocusSession = useMutation(api.focus.startFocusSession);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        setTranscript(transcript);
        
        if (event.results[current].isFinal) {
          processVoiceCommand(transcript.toLowerCase().trim());
        }
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        toast.error('Voice recognition error: ' + event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      toast.error('Speech recognition not supported in this browser');
    }
  }, []);

  const processVoiceCommand = useCallback(async (command: string) => {
    try {
      // Start Pomodoro
      if (command.includes('start pomodoro') || command.includes('begin pomodoro')) {
        await startFocusSession({
          type: 'pomodoro',
          plannedDuration: 25,
        });
        speak('Starting 25-minute Pomodoro session');
        toast.success('Pomodoro session started!');
      }
      
      // Start Focus Mode
      else if (command.includes('start focus mode') || command.includes('enter focus mode')) {
        await startFocusSession({
          type: 'deep_work',
          plannedDuration: 60,
        });
        speak('Entering deep focus mode for 60 minutes');
        toast.success('Focus mode activated!');
      }
      
      // Add Task
      else if (command.includes('add task') || command.includes('create task')) {
        const taskMatch = command.match(/(?:add task|create task):?\s*(.+)/);
        if (taskMatch && taskMatch[1]) {
          const taskTitle = taskMatch[1].trim();
          await createTask({
            title: taskTitle,
            priority: 'medium',
          });
          speak(`Task "${taskTitle}" added to your list`);
          toast.success('Task created successfully!');
        } else {
          speak('Please specify the task after saying "add task"');
        }
      }
      
      // Read Tasks (placeholder - would need task data)
      else if (command.includes('read my tasks') || command.includes('what are my tasks')) {
        speak('Reading your tasks. You have 3 tasks pending. First task: Complete the report. Second task: Review code. Third task: Team meeting.');
        // This would be enhanced with actual task data
      }
      
      // Pause Timer
      else if (command.includes('pause timer') || command.includes('stop timer')) {
        speak('Timer paused');
        toast.info('Timer paused');
        // Timer pause logic would go here
      }
      
      // Help
      else if (command.includes('help') || command.includes('what can you do')) {
        speak('I can help you start pomodoro sessions, add tasks, read your tasks, and control timers. Try saying "start pomodoro" or "add task: your task name"');
      }
      
      else {
        speak('Sorry, I didn\'t understand that command. Say "help" to see available commands.');
      }
    } catch (error) {
      console.error('Error processing voice command:', error);
      toast.error('Failed to process voice command');
    }
  }, [createTask, startFocusSession]);

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
    }
  }, []);

  const startListening = useCallback(() => {
    if (recognition && !isListening) {
      setTranscript('');
      recognition.start();
      setIsListening(true);
      toast.info('Voice recognition started. Speak your command...');
    }
  }, [recognition, isListening]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  }, [recognition, isListening]);

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    speak,
    isSupported: !!recognition,
  };
}
