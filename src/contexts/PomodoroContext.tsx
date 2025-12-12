import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Subject } from '@/types/database';

interface PomodoroContextType {
  isRunning: boolean;
  timeLeft: number;
  currentSession: {
    subjectId?: string;
    bookId?: string;
    researchTopicId?: string;
    type: string;
  } | null;
  subjects: Subject[];
  startTimer: (session?: { subjectId?: string; bookId?: string; researchTopicId?: string; type: string }) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setDuration: (minutes: number) => void;
  duration: number;
  showCompletionModal: boolean;
  setShowCompletionModal: (show: boolean) => void;
  saveSession: (notes?: string, subjectId?: string) => Promise<void>;
}

const PomodoroContext = createContext<PomodoroContextType | null>(null);

export const usePomodoroContext = () => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoroContext must be used within a PomodoroProvider');
  }
  return context;
};

export const PomodoroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSession, setCurrentSession] = useState<PomodoroContextType['currentSession']>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    const { data } = await supabase.from('subjects').select('*');
    if (data) setSubjects(data as Subject[]);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setShowCompletionModal(true);
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const startTimer = useCallback((session?: PomodoroContextType['currentSession']) => {
    if (session) setCurrentSession(session);
    setIsRunning(true);
  }, []);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(duration * 60);
  }, [duration]);

  const handleSetDuration = useCallback((minutes: number) => {
    setDuration(minutes);
    if (!isRunning) {
      setTimeLeft(minutes * 60);
    }
  }, [isRunning]);

  const saveSession = useCallback(async (notes?: string, subjectId?: string) => {
    const sessionSubjectId = subjectId || currentSession?.subjectId;
    
    await supabase.from('study_sessions').insert({
      subject_id: sessionSubjectId || null,
      book_id: currentSession?.bookId || null,
      research_topic_id: currentSession?.researchTopicId || null,
      duration_minutes: duration,
      session_type: 'pomodoro',
      notes: notes || null,
    });

    setCurrentSession(null);
    setShowCompletionModal(false);
    setTimeLeft(duration * 60);
    fetchSubjects();
  }, [currentSession, duration]);

  return (
    <PomodoroContext.Provider
      value={{
        isRunning,
        timeLeft,
        currentSession,
        subjects,
        startTimer,
        pauseTimer,
        resetTimer,
        setDuration: handleSetDuration,
        duration,
        showCompletionModal,
        setShowCompletionModal,
        saveSession,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
};
