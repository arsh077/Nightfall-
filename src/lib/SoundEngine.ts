import { Howl } from 'howler';
import { sounds, Sound } from '../data/sounds';

class SoundEngine {
  private players: Record<string, Howl[]> = {};
  private activeTimers: Record<string, NodeJS.Timeout> = {};
  private baseVolumes: Record<string, number> = {};
  private activeDynamicPlayer: Record<string, Howl> = {};

  constructor() {
    this.init();
  }

  private init() {
    sounds.forEach(s => {
      const paths = s.paths || (s.path ? [s.path] : []);
      this.players[s.id] = paths.map(p => new Howl({
        src: [p],
        // Dynamic sounds (like wind) and normal sounds MUST loop. Only random sounds (birds/thunder) don't loop.
        loop: !s.isRandom, 
        volume: 0,
        preload: true,
        // Removed html5: true to ensure seamless looping via Web Audio API and prevent browser suspension
      }));
    });
  }

  setVolume(id: string, volume: number) {
    this.baseVolumes[id] = volume;
    const soundDef = sounds.find(s => s.id === id);
    if (!soundDef) return;

    if (volume === 0) {
      this.stopSound(id);
      return;
    }

    if (soundDef.isRandom) {
      this.startRandomLoop(id);
    } else if (soundDef.isDynamic) {
      this.startDynamicLoop(id);
    } else {
      const player = this.players[id][0];
      if (!player.playing()) {
        player.volume(0);
        player.play();
        player.fade(0, volume, 2000); // Smooth entry
      } else {
        player.fade(player.volume(), volume, 500);
      }
    }
  }

  private stopSound(id: string) {
    if (this.activeTimers[id]) {
      clearTimeout(this.activeTimers[id]);
      clearInterval(this.activeTimers[id]);
      delete this.activeTimers[id];
    }
    
    this.players[id]?.forEach(player => {
      if (player.playing()) {
        player.fade(player.volume(), 0, 2000);
        // Fix: Only pause if the user hasn't turned the volume back up during the fade
        setTimeout(() => {
          if (this.baseVolumes[id] === 0) {
            player.pause();
          }
        }, 2100);
      }
    });
  }

  private startRandomLoop(id: string) {
    if (this.activeTimers[id]) return; // Already running

    const scheduleNext = () => {
      if (this.baseVolumes[id] <= 0) {
        delete this.activeTimers[id];
        return;
      }

      const players = this.players[id];
      const player = players[Math.floor(Math.random() * players.length)];
      
      // Slight random volume variation (e.g., 50% to 150% of base volume)
      const v = this.baseVolumes[id] * (0.5 + Math.random());
      const targetVolume = Math.min(1, v);
      
      player.stop(); // Ensure it plays from the beginning (like seek to zero)
      player.volume(targetVolume);
      player.play();

      // Random delay between 12 and 32 seconds
      const delay = 12000 + Math.random() * 20000; 
      this.activeTimers[id] = setTimeout(scheduleNext, delay);
    };

    scheduleNext();
  }

  private startDynamicLoop(id: string) {
    if (this.activeTimers[id]) return;

    const players = this.players[id];
    
    if (!this.activeDynamicPlayer[id]) {
        this.activeDynamicPlayer[id] = players[Math.floor(Math.random() * players.length)];
    }
    let currentPlayer = this.activeDynamicPlayer[id];
    
    if (!currentPlayer.playing()) {
        currentPlayer.volume(0);
        currentPlayer.play();
        currentPlayer.fade(0, this.baseVolumes[id], 2000);
    } else {
        currentPlayer.fade(currentPlayer.volume(), this.baseVolumes[id], 2000);
    }

    this.activeTimers[id] = setInterval(() => {
      if (this.baseVolumes[id] <= 0) {
        clearInterval(this.activeTimers[id]);
        delete this.activeTimers[id];
        return;
      }

      // Micro variation: randomly switch tracks sometimes
      if (players.length > 1 && Math.random() > 0.7) {
        const nextPlayer = players[Math.floor(Math.random() * players.length)];
        if (nextPlayer !== currentPlayer) {
          const oldPlayer = currentPlayer;
          oldPlayer.fade(oldPlayer.volume(), 0, 3000);
          
          // Fix: Ensure we don't pause it if it somehow became active again
          setTimeout(() => {
            if (this.activeDynamicPlayer[id] !== oldPlayer) {
                oldPlayer.pause();
            }
          }, 3100);
          
          currentPlayer = nextPlayer;
          this.activeDynamicPlayer[id] = currentPlayer;
          currentPlayer.volume(0);
          currentPlayer.play();
        }
      }

      // Breathing wind: fluctuate volume around baseVolume
      const fluctuation = 0.4 + Math.random() * 0.8;
      const targetVolume = Math.min(1, this.baseVolumes[id] * fluctuation);
      
      if (currentPlayer.playing()) {
          currentPlayer.fade(currentPlayer.volume(), targetVolume, 2000);
      } else {
          // Safety catch in case it stopped
          currentPlayer.volume(0);
          currentPlayer.play();
          currentPlayer.fade(0, targetVolume, 2000);
      }
      
    }, 3000);
  }

  stopAll() {
    Object.keys(this.players).forEach(id => {
      this.setVolume(id, 0);
    });
  }
}

export const engine = new SoundEngine();
