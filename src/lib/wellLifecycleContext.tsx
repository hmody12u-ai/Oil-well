import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SHARED_WELL_PARAMS,
  INITIAL_OPERATIONAL_DECISIONS,
  runCoupledLifecycleModel,
} from '../engine/productionModel';
import type {
  CoupledEngineeringResults,
  OperationalDecisionRecord,
  SharedWellParameters,
} from '../types/module18';

const SHARED_DB_STORAGE_KEY = 'bucs151h_shared_well_db_v1';

interface PersistedSharedDb {
  params: SharedWellParameters;
  decisions: OperationalDecisionRecord[];
}

function loadSharedDb(): PersistedSharedDb {
  try {
    const raw = window.localStorage.getItem(SHARED_DB_STORAGE_KEY);
    if (!raw) {
      return {
        params: DEFAULT_SHARED_WELL_PARAMS,
        decisions: INITIAL_OPERATIONAL_DECISIONS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedSharedDb>;
    return {
      params: { ...DEFAULT_SHARED_WELL_PARAMS, ...(parsed.params ?? {}) },
      decisions:
        Array.isArray(parsed.decisions) && parsed.decisions.length > 0
          ? parsed.decisions
          : INITIAL_OPERATIONAL_DECISIONS,
    };
  } catch {
    return {
      params: DEFAULT_SHARED_WELL_PARAMS,
      decisions: INITIAL_OPERATIONAL_DECISIONS,
    };
  }
}

interface WellLifecycleContextValue {
  params: SharedWellParameters;
  results: CoupledEngineeringResults;
  decisions: OperationalDecisionRecord[];
  updateParam: <K extends keyof SharedWellParameters>(key: K, value: SharedWellParameters[K]) => void;
  addDecision: (rec: OperationalDecisionRecord) => void;
  removeDecision: (id: string) => void;
  resetSharedDb: () => void;
}

const WellLifecycleContext = createContext<WellLifecycleContextValue | null>(null);

export const WellLifecycleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<PersistedSharedDb>(() => loadSharedDb());

  useEffect(() => {
    try {
      window.localStorage.setItem(SHARED_DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Safe fallback
    }
  }, [db]);

  const updateParam = useCallback(
    <K extends keyof SharedWellParameters>(key: K, value: SharedWellParameters[K]) => {
      setDb((prev) => ({
        ...prev,
        params: { ...prev.params, [key]: value },
      }));
    },
    []
  );

  const addDecision = useCallback((rec: OperationalDecisionRecord) => {
    setDb((prev) => ({
      ...prev,
      decisions: [rec, ...prev.decisions],
    }));
  }, []);

  const removeDecision = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      decisions: prev.decisions.filter((d) => d.id !== id),
    }));
  }, []);

  const resetSharedDb = useCallback(() => {
    setDb({
      params: DEFAULT_SHARED_WELL_PARAMS,
      decisions: INITIAL_OPERATIONAL_DECISIONS,
    });
    try {
      window.localStorage.removeItem(SHARED_DB_STORAGE_KEY);
    } catch {
      // Safe fallback
    }
  }, []);

  const results = useMemo(() => runCoupledLifecycleModel(db.params), [db.params]);

  const value = useMemo(
    () => ({
      params: db.params,
      results,
      decisions: db.decisions,
      updateParam,
      addDecision,
      removeDecision,
      resetSharedDb,
    }),
    [db.params, db.decisions, results, updateParam, addDecision, removeDecision, resetSharedDb]
  );

  return (
    <WellLifecycleContext.Provider value={value}>
      {children}
    </WellLifecycleContext.Provider>
  );
};

export function useWellLifecycle(): WellLifecycleContextValue {
  const ctx = useContext(WellLifecycleContext);
  if (!ctx) {
    throw new Error('useWellLifecycle must be used within WellLifecycleProvider');
  }
  return ctx;
}
