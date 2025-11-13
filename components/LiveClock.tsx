"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";

export function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    // Set initial time on client side only
    setTime(new Date());

    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Show placeholder during SSR
  if (!time) {
    return (
      <div className="flex items-center gap-2 text-sm font-mono">
        <div className="flex items-center gap-1">
          <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
            Loading...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm font-mono">
      <div className="flex items-center gap-1">
        <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
          {format(time, "dd MMM yyyy")}
        </span>
        <span className="text-muted-foreground">|</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
          {format(time, "HH:mm:ss")}
        </span>
      </div>
    </div>
  );
}
