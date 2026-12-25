export type HeroTransitionMode = 'Time Machine' | 'Match Cut' | 'Hyper-Zoom';
export type HeroEngineMode = 'OMNI Flow · 60fps' | 'Neural Blend';
export type HeroEntryAction = 'render' | 'create' | 'new' | 'project';

export interface HeroLaunchSelection {
  transition: HeroTransitionMode;
  engine: HeroEngineMode;
}

export interface HeroLaunchPreset extends HeroLaunchSelection {
  entryAction: HeroEntryAction;
}

export const DEFAULT_HERO_SELECTION: HeroLaunchSelection = {
  transition: 'Time Machine',
  engine: 'OMNI Flow · 60fps',
};
