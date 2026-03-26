import { CloudRain, Wind, Bird, CloudLightning, Waves, Moon, Trees, Sparkles, Flame } from "lucide-react";

export interface Sound {
  id: string;
  name: string;
  path?: string;
  paths?: string[];
  icon: any;
  isPremium?: boolean;
  isRandom?: boolean;
  isDynamic?: boolean;
}

export const sounds: Sound[] = [
  { id: "rain", name: "Rain", path: "https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg", icon: CloudRain },
  { 
    id: "wind", 
    name: "Wind", 
    paths: [
      "https://actions.google.com/sounds/v1/weather/strong_wind.ogg",
      "https://actions.google.com/sounds/v1/weather/wind_blowing_through_trees.ogg"
    ], 
    icon: Wind,
    isDynamic: true 
  },
  { id: "birds_basic", name: "Basic Birds", path: "https://actions.google.com/sounds/v1/animals/birds_in_forest.ogg", icon: Bird },
  { id: "birds_koyal", name: "Koyal", path: "https://actions.google.com/sounds/v1/animals/bird_chirp.ogg", icon: Bird, isPremium: true, isRandom: true },
  { id: "thunder", name: "Thunder", path: "https://actions.google.com/sounds/v1/weather/thunder_crack.ogg", icon: CloudLightning, isPremium: true, isRandom: true },
  { id: "hum", name: "Deep Hum", path: "https://actions.google.com/sounds/v1/science_fiction/spaceship_engine.ogg", icon: Waves, isPremium: true },
];

export const presets = [
  {
    id: "deep_sleep",
    name: "Deep Sleep",
    icon: Moon,
    volumes: { rain: 0.7, hum: 0.3 }
  },
  {
    id: "forest_calm",
    name: "Forest Calm",
    icon: Trees,
    volumes: { rain: 0.3, wind: 0.2, birds_basic: 0.1 }
  },
  {
    id: "koyal_night",
    name: "Koyal Night",
    icon: Sparkles,
    volumes: { rain: 0.5, hum: 0.2, wind: 0.15, birds_koyal: 0.1 }
  },
  {
    id: "cozy_mode",
    name: "Cozy Mode",
    icon: Flame,
    volumes: { rain: 0.4, hum: 0.3, wind: 0.15 }
  }
];
