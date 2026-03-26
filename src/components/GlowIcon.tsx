import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface GlowIconProps {
  icon: any;
  active: boolean;
  className?: string;
}

export function GlowIcon({ icon: Icon, active, className }: GlowIconProps) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {active && (
        <motion.div
          className="absolute inset-0 rounded-full bg-white/20 blur-md"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      <Icon
        className={cn(
          "relative z-10 transition-colors duration-500",
          active ? "text-white" : "text-white/40"
        )}
        size={24}
      />
    </div>
  );
}
