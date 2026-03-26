import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface WaveformProps {
  active: boolean;
  className?: string;
}

export function Waveform({ active, className }: WaveformProps) {
  const bars = 12;

  return (
    <div className={cn("flex items-center gap-[2px] h-8", className)}>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-white/40 rounded-full"
          initial={{ height: "20%" }}
          animate={{
            height: active ? ["20%", "80%", "40%", "100%", "20%"] : "20%",
            backgroundColor: active ? "rgba(255, 255, 255, 0.8)" : "rgba(255, 255, 255, 0.2)",
          }}
          transition={{
            duration: 1.5 + Math.random() * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 0.5,
          }}
        />
      ))}
    </div>
  );
}
