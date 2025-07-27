import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Id } from '@/convex/_generated/dataModel';

interface FocusSession {
  id: string;
  roomId?: Id<"focusRooms">;
  taskId?: Id<"tasks">;
  startTime: number;
  duration: number; // in minutes
  elapsed: number; // in seconds
  isActive: boolean;
  isPaused: boolean;
  type: 'pomodoro' | 'deep_work' | 'custom';
}

interface FocusSessionState {
  currentSession: FocusSession | null;
  sessionHistory: FocusSession[];
  totalFocusTime: number;
  streak: number;
  level: number;
  points: number;
  badges: string[];
}

type FocusSessionAction =
  | { type: 'START_SESSION'; payload: Omit<FocusSession, 'id' | 'elapsed' | 'isActive'> }
  | { type: 'UPDATE_ELAPSED'; payload: number }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'COMPLETE_SESSION' }
  | { type: 'EXIT_SESSION' }
  | { type: 'LOAD_SESSION_DATA'; payload: Partial<FocusSessionState> };

const initialState: FocusSessionState = {
  currentSession: null,
  sessionHistory: [],
  totalFocusTime: 0,
  streak: 0,
  level: 1,
  points: 0,
  badges: [],
};

function focusSessionReducer(state: FocusSessionState, action: FocusSessionAction): FocusSessionState {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        currentSession: {
          ...action.payload,
          id: Date.now().toString(),
          elapsed: 0,
          isActive: true,
        },
      };
    
    case 'UPDATE_ELAPSED':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          elapsed: action.payload,
        },
      };
    
    case 'PAUSE_SESSION':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          isPaused: true,
        },
      };
    
    case 'RESUME_SESSION':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          isPaused: false,
        },
      };
    
    case 'COMPLETE_SESSION':
      if (!state.currentSession) return state;
      const completedSession = {
        ...state.currentSession,
        isActive: false,
      };
      return {
        ...state,
        currentSession: null,
        sessionHistory: [...state.sessionHistory, completedSession],
        totalFocusTime: state.totalFocusTime + Math.floor(completedSession.elapsed / 60),
        points: state.points + Math.floor(completedSession.elapsed / 60) * 10,
      };
    
    case 'EXIT_SESSION':
      return {
        ...state,
        currentSession: null,
      };
    
    case 'LOAD_SESSION_DATA':
      return {
        ...state,
        ...action.payload,
      };
    
    default:
      return state;
  }
}

const FocusSessionContext = createContext<{
  state: FocusSessionState;
  dispatch: React.Dispatch<FocusSessionAction>;
} | null>(null);

export function FocusSessionProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(focusSessionReducer, initialState);

  // Load session data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('focusSessionData');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({ type: 'LOAD_SESSION_DATA', payload: parsedData });
      } catch (error) {
        console.error('Failed to load session data:', error);
      }
    }
  }, []);

  // Save session data to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('focusSessionData', JSON.stringify(state));
  }, [state]);

  // Timer effect for active sessions
  useEffect(() => {
    if (!state.currentSession?.isActive || state.currentSession?.isPaused) {
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - state.currentSession!.startTime) / 1000);
      dispatch({ type: 'UPDATE_ELAPSED', payload: elapsed });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.currentSession?.isActive, state.currentSession?.isPaused, state.currentSession?.startTime]);

  return (
    <FocusSessionContext.Provider value={{ state, dispatch }}>
      {children}
    </FocusSessionContext.Provider>
  );
}

export function useFocusSession() {
  const context = useContext(FocusSessionContext);
  if (!context) {
    throw new Error('useFocusSession must be used within a FocusSessionProvider');
  }
  return context;
}
