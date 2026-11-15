import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_CMS_DATA } from '../data/seedData';
import type { CmsData } from '../types/k3';

interface CmsContextValue {
  data: CmsData;
  loading: boolean;
  refreshCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue>({
  data: SEED_CMS_DATA,
  loading: false,
  refreshCms: async () => {},
});

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CmsData>(SEED_CMS_DATA);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/public');
      if (res.ok) {
        const json = (await res.json()) as Partial<CmsData>;
        setData((prev) => ({
          ...prev,
          ...json,
          leads: prev.leads,
        }));
      }
    } catch {
      // Keep seed data fallback if backend fetch fails transiently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCms();
  }, [refreshCms]);

  return (
    <CmsContext.Provider value={{ data, loading, refreshCms }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  return useContext(CmsContext);
}
