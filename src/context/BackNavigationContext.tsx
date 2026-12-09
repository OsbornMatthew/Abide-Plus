import React, { createContext, useCallback, useContext, useRef } from 'react';

type BackHandlerFn = () => boolean;

interface BackNavigationContextType {
  registerBackHandler: (handler: BackHandlerFn) => () => void;
  runRegisteredBackHandlers: () => boolean;
}

const BackNavigationContext = createContext<BackNavigationContextType | null>(null);

/**
 * Lightweight ref-backed LIFO back-handler registry so screens and in-screen
 * sections can intercept Android hardware back / swipe-back without re-renders.
 */
export const BackNavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const handlersRef = useRef<{ id: number; fn: BackHandlerFn }[]>([]);
  const nextIdRef = useRef(1);

  const registerBackHandler = useCallback((fn: BackHandlerFn) => {
    const id = nextIdRef.current++;
    handlersRef.current.push({ id, fn });
    return () => {
      handlersRef.current = handlersRef.current.filter((entry) => entry.id !== id);
    };
  }, []);

  const runRegisteredBackHandlers = useCallback(() => {
    const list = handlersRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      try {
        if (list[i].fn()) {
          return true;
        }
      } catch {
        // Ignore stale handler errors
      }
    }
    return false;
  }, []);

  return (
    <BackNavigationContext.Provider value={{ registerBackHandler, runRegisteredBackHandlers }}>
      {children}
    </BackNavigationContext.Provider>
  );
};

export const useBackNavigation = (): BackNavigationContextType => {
  const ctx = useContext(BackNavigationContext);
  if (!ctx) {
    return {
      registerBackHandler: () => () => {},
      runRegisteredBackHandlers: () => false,
    };
  }
  return ctx;
};
