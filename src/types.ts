export interface Calculation {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export interface AppSettings {
  glitchIntensity: number;
  crtEffect: boolean;
  noiseEffect: boolean;
  soundEnabled: boolean;
}

export type View = 'calculate' | 'history' | 'settings';
