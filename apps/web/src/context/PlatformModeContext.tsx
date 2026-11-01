'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { PlatformMode } from '@/lib/navigation/platform';

interface PlatformModeState {
  mode: PlatformMode;
  setMode: (mode: PlatformMode) => void;
}

const PlatformModeContext = createContext<PlatformModeState>({
  mode: 'uy-joy',
  setMode: () => {},
});

export function PlatformModeProvider({
  children,
  initial = 'uy-joy',
}: {
  children: React.ReactNode;
  initial?: PlatformMode;
}) {
  const [mode, setModeState] = useState<PlatformMode>(initial);
  const setMode = useCallback((m: PlatformMode) => setModeState(m), []);

  return (
    <PlatformModeContext.Provider value={{ mode, setMode }}>
      {children}
    </PlatformModeContext.Provider>
  );
}

export function usePlatformMode() {
  return useContext(PlatformModeContext);
}
