import { useState, useEffect } from "react";
import { Sound } from "../data/sounds";
import { engine } from "../lib/SoundEngine";
import { GlowIcon } from "./GlowIcon";
import { Waveform } from "./Waveform";
import { Lock } from "lucide-react";
import { cn } from "../lib/utils";

interface MixerItemProps {
  sound: Sound;
  volume: number;
  onVolumeChange: (id: string, volume: number) => void;
}

export function MixerItem({ sound, volume, onVolumeChange }: MixerItemProps) {
  const [localVolume, setLocalVolume] = useState(volume);

  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setLocalVolume(v);
    onVolumeChange(sound.id, v);
    engine.setVolume(sound.id, v);
  };

  const isActive = localVolume > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 p-4 rounded-2xl transition-all duration-500",
        isActive ? "bg-white/5 shadow-[0_0_30px_rgba(255,255,255,0.03)]" : "bg-transparent hover:bg-white/[0.02]"
      )}
    >
      <div className="flex items-center gap-4">
        <GlowIcon icon={sound.icon} active={isActive} />

        <div className="flex-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn("font-medium transition-colors duration-500", isActive ? "text-white" : "text-white/60")}>
              {sound.name}
            </span>
            {sound.isPremium && (
              <Lock size={12} className="text-amber-400/70" />
            )}
          </div>
          <span className={cn("text-xs font-mono transition-colors duration-500", isActive ? "text-white/80" : "text-white/30")}>
            {Math.round(localVolume * 100)}%
          </span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Waveform active={isActive} className="w-24 shrink-0" />

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localVolume}
          onChange={handleChange}
          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-125 transition-all"
        />
      </div>
    </div>
  );
}
