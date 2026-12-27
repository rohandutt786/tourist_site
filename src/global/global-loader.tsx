"use client";

import { usePathname } from "next/navigation";
import React, { createContext, useContext, useEffect, useState } from "react";

interface LoadingContextType {
  loading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType>({
  loading: false,
  startLoading: () => { },
  stopLoading: () => { },
});

export function GlobalLoader({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const startLoading = () => setLoading(true);
  const stopLoading = () => setLoading(false);

  // Instant scroll reset on route change without artificial blocking overlay
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <LoadingContext.Provider value={{ loading, startLoading, stopLoading }}>
      {children}

      {loading && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center z-[9999]">
          <div className="w-10 h-10 border-4 border-[#002855] border-t-[#d4af37] rounded-full animate-spin" />
        </div>
      )}
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  return useContext(LoadingContext);
}
