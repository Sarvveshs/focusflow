import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Square, 
  Mic, 
  MicOff, 
  Volume2,
  Settings,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useVoiceCommands } from '@/hooks/use-voice-commands';
import { useSmartTimer } from '@/hooks/use-smart-timer';
import { toast } from 'sonner';

interface VoiceTimerProps {
  onTimerComplete?: () => void;
  className?: string;
}

export function VoiceTimer({ onTimerComplete, className }: VoiceTimerProps) {
  const { 
    isListening, 
    startListening, 
    stopListening, 
    lastCommand,
    speak,
    isSupported 
  } = useVoiceCommands();
  
  const {
    timeRemaining,
    isActive,
    isPaused,
    timerType,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerDuration
  } = useSmartTimer();

  const [showVoiceIndicator, setShowVoiceIndicator] = useState(false);

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle timer completion
  useEffect(() => {
    if (timeRemaining === 0 && isActive) {
      // Timer completed
      speak("Timer completed! Great work!");
      toast.success("🎉 Timer completed! Great work!");
      
      // Trigger completion callback
      onTimerComplete?.();
      
      // Show browser notification
      if (Notification.permission === 'granted') {
        new Notification('Prodflix Timer', {
          body: 'Your focus session is complete!',
          icon: '/logo.png'
        });
      }
    }
  }, [timeRemaining, isActive, speak, onTimerComplete]);

  // Voice command feedback
  useEffect(() => {
    if (lastCommand) {
      setShowVoiceIndicator(true);
      setTimeout(() => setShowVoiceIndicator(false), 2000);
    }
  }, [lastCommand]);

  // Request notification permission on mount
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
      toast.info("Voice commands disabled");
    } else {
      startListening();
      toast.success("Voice commands enabled - try saying 'start pomodoro'");
    }
  };

  const handleStartPause = () => {
    if (isActive && !isPaused) {
      pauseTimer();
      speak("Timer paused");
    } else {
      startTimer();
      speak("Timer started");
    }
  };

  const handleReset = () => {
    resetTimer();
    speak("Timer reset");
  };

  const handleQuickStart = (minutes: number, type: 'pomodoro' | 'break' | 'custom') => {
    setTimerDuration(minutes * 60, type);
    startTimer();
    speak(`${type} timer started for ${minutes} minutes`);
  };

  if (!isSupported) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">
            Voice commands are not supported in this browser
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={className}
    >
      <Card className="relative overflow-hidden">
        {/* Voice indicator */}
        {showVoiceIndicator && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-0 left-0 right-0 bg-green-500 text-white text-center py-1 text-sm z-10"
          >
            Voice command received: "{lastCommand}"
          </motion.div>
        )}

        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Voice Timer
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={timerType === 'pomodoro' ? 'default' : 'secondary'}>
                {timerType}
              </Badge>
              <Button
                variant={isListening ? "default" : "outline"}
                size="sm"
                onClick={handleVoiceToggle}
                className={isListening ? "bg-green-600 hover:bg-green-700" : ""}
              >
                {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Timer Display */}
          <div className="text-center">
            <motion.div
              key={timeRemaining}
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              className="text-6xl font-mono font-bold text-primary mb-2"
            >
              {formatTime(timeRemaining)}
            </motion.div>
            <p className="text-muted-foreground">
              {isActive ? (isPaused ? 'Paused' : 'Running') : 'Ready to start'}
            </p>
          </div>

          {/* Timer Controls */}
          <div className="flex justify-center gap-3">
            <Button
              onClick={handleStartPause}
              size="lg"
              className="bg-red-600 hover:bg-red-700"
            >
              {isActive && !isPaused ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start
                </>
              )}
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
            >
              <Square className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Quick Start Options */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickStart(25, 'pomodoro')}
              disabled={isActive}
            >
              25m Focus
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickStart(5, 'break')}
              disabled={isActive}
            >
              5m Break
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickStart(15, 'break')}
              disabled={isActive}
            >
              15m Break
            </Button>
          </div>

          {/* Voice Commands Help */}
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              Voice Commands
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• "Start pomodoro" - Start 25min timer</p>
              <p>• "Start focus mode" - Begin focus session</p>
              <p>• "Pause timer" - Pause current timer</p>
              <p>• "Add task: [description]" - Create new task</p>
              <p>• "Read my tasks" - Hear your task list</p>
            </div>
          </div>

          {/* Listening Status */}
          {isListening && (
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-center text-green-600 font-medium"
            >
              🎤 Listening for voice commands...
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
