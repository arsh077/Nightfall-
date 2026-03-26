/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { sounds, presets } from "./data/sounds";
import { engine } from "./lib/SoundEngine";
import { MixerItem } from "./components/MixerItem";
import { motion } from "motion/react";
import { Moon, Play, Square, VolumeX } from "lucide-react";

export default function App() {
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Load saved preset on mount
    const saved = localStorage.getItem("ambient_preset");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setVolumes(parsed);
        // We don't auto-play on load to respect browser policies
      } catch (e) {
        console.error("Failed to load preset", e);
      }
    }
  }, []);

  const handleVolumeChange = (id: string, volume: number) => {
    const newVolumes = { ...volumes, [id]: volume };
    setVolumes(newVolumes);
    localStorage.setItem("ambient_preset", JSON.stringify(newVolumes));

    // If any sound is playing, ensure global playing state is true
    if (Object.values(newVolumes).some((v) => v > 0)) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const applyPreset = (presetVolumes: Record<string, number>) => {
    // Stop all current sounds
    engine.stopAll();
    
    // Apply new volumes
    setVolumes(presetVolumes);
    localStorage.setItem("ambient_preset", JSON.stringify(presetVolumes));
    
    // Play new sounds
    Object.entries(presetVolumes).forEach(([id, vol]) => {
      engine.setVolume(id, vol);
    });
    
    setIsPlaying(true);
  };

  const togglePlayAll = () => {
    if (isPlaying) {
      engine.stopAll();
      setIsPlaying(false);
    } else {
      Object.entries(volumes).forEach(([id, vol]) => {
        if (vol > 0) engine.setVolume(id, vol);
      });
      setIsPlaying(true);
    }
  };

  const clearAll = () => {
    engine.stopAll();
    setVolumes({});
    localStorage.removeItem("ambient_preset");
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white/90 font-sans selection:bg-white/10 flex flex-col items-center justify-center p-4 sm:p-8">
      
      {/* Background Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      <div className="relative z-10 w-full max-w-2xl flex flex-col gap-12">
        
        {/* Header */}
        <header className="flex flex-col items-center gap-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <Moon className="w-12 h-12 text-white/80 mb-6 mx-auto" strokeWidth={1.5} />
            <h1 className="text-4xl sm:text-5xl font-light tracking-tight mb-3">
              Nightfall
            </h1>
            <p className="text-white/40 font-light tracking-wide text-sm sm:text-base">
              Control the atmosphere.
            </p>
          </motion.div>
        </header>

        {/* Presets */}
        <section className="flex flex-wrap justify-center gap-3">
          {presets.map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset.volumes)}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-sm font-medium text-white/70 hover:text-white"
              >
                <Icon size={14} />
                {preset.name}
              </button>
            );
          })}
        </section>

        {/* Mixer */}
        <section className="flex flex-col gap-2 bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-4 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-white/30">
              Mixer
            </h2>
            <div className="flex gap-2">
              <button
                onClick={clearAll}
                className="p-2 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                title="Clear All"
              >
                <VolumeX size={16} />
              </button>
              <button
                onClick={togglePlayAll}
                className="p-2 rounded-full bg-white text-black hover:scale-105 transition-transform"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sounds.map((sound) => (
              <MixerItem
                key={sound.id}
                sound={sound}
                volume={volumes[sound.id] || 0}
                onVolumeChange={handleVolumeChange}
              />
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-white/20 text-xs font-mono tracking-widest uppercase">
          Sound quality &gt; quantity
        </footer>
      </div>
    </div>
  );
}

