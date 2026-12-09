import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface PrayerTimerState {
  isRunning: boolean;
  secondsLeft: number;
  totalSeconds: number;
  selectedMinutes: number;
}

interface PrayerTimerContextType {
  prayerTimer: PrayerTimerState;
  startPrayerTimer: (minutes?: number) => void;
  pausePrayerTimer: () => void;
  resumePrayerTimer: () => void;
  resetPrayerTimer: (minutes?: number) => void;
  showPrayerTimerModal: boolean;
  setShowPrayerTimerModal: (show: boolean) => void;
}

const PrayerTimerContext = createContext<PrayerTimerContextType | null>(null);

export const PrayerTimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prayerTimer, setPrayerTimer] = useState<PrayerTimerState>({
    isRunning: false,
    secondsLeft: 10 * 60,
    totalSeconds: 10 * 60,
    selectedMinutes: 10,
  });
  const [showPrayerTimerModal, setShowPrayerTimerModal] = useState(false);

  useEffect(() => {
    if (!prayerTimer.isRunning) return;
    const interval = setInterval(() => {
      setPrayerTimer((prev) => {
        if (!prev.isRunning || prev.secondsLeft <= 1) {
          return { ...prev, isRunning: false, secondsLeft: 0 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [prayerTimer.isRunning]);

  const startPrayerTimer = useCallback((minutes?: number) => {
    setPrayerTimer((prev) => {
      const mins = minutes || prev.selectedMinutes || 10;
      return {
        isRunning: true,
        selectedMinutes: mins,
        totalSeconds: mins * 60,
        secondsLeft: mins * 60,
      };
    });
  }, []);

  const pausePrayerTimer = useCallback(() => {
    setPrayerTimer((prev) => ({ ...prev, isRunning: false }));
  }, []);

  const resumePrayerTimer = useCallback(() => {
    setPrayerTimer((prev) => (prev.secondsLeft > 0 ? { ...prev, isRunning: true } : prev));
  }, []);

  const resetPrayerTimer = useCallback((minutes?: number) => {
    setPrayerTimer((prev) => {
      const mins = minutes || prev.selectedMinutes || 10;
      return {
        isRunning: false,
        selectedMinutes: mins,
        totalSeconds: mins * 60,
        secondsLeft: mins * 60,
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      prayerTimer,
      startPrayerTimer,
      pausePrayerTimer,
      resumePrayerTimer,
      resetPrayerTimer,
      showPrayerTimerModal,
      setShowPrayerTimerModal,
    }),
    [prayerTimer, showPrayerTimerModal, startPrayerTimer, pausePrayerTimer, resumePrayerTimer, resetPrayerTimer]
  );

  return <PrayerTimerContext.Provider value={value}>{children}</PrayerTimerContext.Provider>;
};

export const usePrayerTimer = (): PrayerTimerContextType => {
  const ctx = useContext(PrayerTimerContext);
  if (!ctx) {
    throw new Error('usePrayerTimer must be used within a PrayerTimerProvider');
  }
  return ctx;
};
