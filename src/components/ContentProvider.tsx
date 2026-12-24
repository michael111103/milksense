"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { applyContent, fetchLiveContent } from "@/lib/content";

const Ctx = createContext(0);
/** versi konten yang sedang dipakai (0 = bawaan) */
export const useContentVersion = () => useContext(Ctx);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    fetchLiveContent()
      .then((c) => {
        if (!alive || !c) return;
        applyContent(c.data);
        setVersion(c.version);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return (
    <Ctx.Provider value={version}>
      <div key={version} className="contents">{children}</div>
    </Ctx.Provider>
  );
}
