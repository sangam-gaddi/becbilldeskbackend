"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export function FloatingClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());

    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!time) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 1 }}
      className="fixed bottom-6 left-6 z-50 pointer-events-none"
    >
      <div className="bg-card/80 backdrop-blur-md border shadow-lg rounded-lg px-4 py-3">
        <div className="flex items-center gap-3 font-mono text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
              {format(time, "dd MMM yyyy")}
            </span>
          </div>
          <div className="h-4 w-px bg-border"></div>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums tracking-wide">
            {format(time, "HH:mm:ss")}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
