
export enum GameMode {
  SIMPLE = 'SIMPLE',
  ADVANCED = 'ADVANCED'
}

export enum Scene {
  STANDBY = 'STANDBY',
  PRE_MATCH = 'PRE_MATCH',
  INTRO_HOME = 'INTRO_HOME',
  INTRO_AWAY = 'INTRO_AWAY',
  GAME_ACTIVE = 'GAME_ACTIVE',
  GOAL_HOME = 'GOAL_HOME',
  GOAL_AWAY = 'GOAL_AWAY',
  TIMEOUT = 'TIMEOUT',
  PAUSE = 'PAUSE',
  POST_MATCH = 'POST_MATCH'
}

export interface Player {
  id: string;
  number: string;
  name: string;
  imageUrl?: string;
}

export interface GoalEvent {
  id: string;
  team: 'HOME' | 'AWAY';
  period: number | 'OT';
  time: number;
  scorerId?: string;
  assistId?: string;
  timestamp: number;
}

export interface Penalty {
  id: string;
  team: 'HOME' | 'AWAY';
  playerNumber: string;
  duration: number;
  originalDuration: number;
  reason?: string;
}

export interface Team {
  id: 'HOME' | 'AWAY';
  /** The ID of the team in the library/database, used for persistence */
  libraryId?: string;
  name: string;
  internalName?: string;
  shortName: string;
  color: string;
  logoUrl: string;
  score: number;
  players: Player[];
}

export interface MatchConfig {
  periodLength: number;
  totalPeriods: number;
  hasOvertime: boolean;
  overtimeLength: number;
  isSuddenDeath: boolean;
  hasBuzzerInterval: boolean;
  buzzerIntervalSeconds: number;
  penaltyOptions: number[];
  hasTimeout: boolean;
  intermissionLength: number;
  autoGoalDuration: number;
  autoPlayerOverlayDuration: number;
}

export interface TeamProfile {
  id: string;
  type: 'HOME_CLUB' | 'OPPONENT';
  name: string;
  internalName?: string;
  shortName: string;
  color: string;
  logoUrl: string;
  players: Player[];
  matchConfig?: MatchConfig;
  mediaButtons?: QuickMediaButton[];
}

export interface MatchProfile {
  id: string;
  name: string;
  config: MatchConfig;
  isCustom: boolean;
}

export interface PreMatchTimer {
  isActive: boolean;
  timeRemaining: number;
  targetTime?: string; // HH:mm format
}

export interface BackgroundOption {
  id: string;
  name: string;
  url: string;
  thumbnail: string;
}

export interface SponsorSlide {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  name: string;
  rollId: number;
}

export interface PlayerPresentationState {
  isActive: boolean;
  teamId: 'HOME' | 'AWAY' | null;
  currentIndex: number;
  intervalSeconds: number;
  selectedPlayerIds: string[];
}

export interface MatchState {
  matchConfig: MatchConfig;
  timeRemaining: number;
  period: number;
  isOvertime: boolean;
  isClockRunning: boolean;
  isTimeoutActive: boolean;
  timeoutTeam: 'HOME' | 'AWAY' | null;
  timeoutTimeRemaining: number;
  homeTimeoutUsed: boolean;
  awayTimeoutUsed: boolean;
  activeScene: Scene;
  homeTeam: Team;
  awayTeam: Team;
  penalties: Penalty[];
  shots: { home: number; away: number };
  goalEvents: GoalEvent[];
  profiles: MatchProfile[];
  teamLibrary: TeamProfile[];
  preMatchTimer: PreMatchTimer;
  activeBackgroundId: string;
  sponsorSlides: SponsorSlide[];
  activeRollId: number;
  currentSlideIndex: number;
  slideDuration: number;
  overlayPlayer: { player: Player; teamId: 'HOME' | 'AWAY' } | null;
  /* PLAYER PRESENTATION */
  playerPresentation: PlayerPresentationState;

  /* QUICK MEDIA BUTTONS */
  homeMediaButtons: QuickMediaButton[];
  awayMediaButtons: QuickMediaButton[];
  activeMediaId: string | null;

  /* PENALTY SHOOTOUT */
  penaltyShootout: PenaltyShootoutState;

  /* SYSTEM */
  isOutputOpen: boolean;
  lastActivityTimestamp: number;
  showAwayGoalScene: boolean;
  lastTransitionTimestamp: number;
  lastTransitionType: 'PERIOD_END' | 'PAUSE_END' | null;
}

export interface QuickMediaButton {
  id: string;
  label: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  hasAudio: boolean;
}

export type PenaltyShotResult = null | 'GOAL' | 'MISS';

export interface PenaltyShootoutState {
  isActive: boolean;
  homeShots: PenaltyShotResult[];
  awayShots: PenaltyShotResult[];
  currentRound: number; // 0-indexed, represents the box count (starts at 5)
}

export const INITIAL_PERIOD_LENGTH = 20 * 60;

export interface ScheduledMatch {
  id: string;
  date: string; // ISO String
  homeTeam: TeamProfile;
  awayTeam: TeamProfile;
  category: string;
  comment?: string;
  status: 'SCHEDULED' | 'COMPLETED';
}


// Spotify Web Playback SDK Types
declare global {
  interface Window {
    Spotify: {
      Player: new (options: SpotifyPlayerOptions) => SpotifyPlayer;
    };
    onSpotifyWebPlaybackSDKReady: () => void;
    electron?: {
      getDisplays: () => Promise<ElectronDisplay[]>;
      checkForUpdates: () => Promise<any>;
      downloadUpdate: () => Promise<any>;
      quitAndInstall: () => Promise<void>;
      onUpdateAvailable: (callback: (info: any) => void) => void;
      onUpdateNotAvailable: (callback: (info: any) => void) => void;
      onUpdateDownloaded: (callback: (info: any) => void) => void;
      onUpdateError: (callback: (err: string) => void) => void;
      onUpdateReminder: (callback: (version: string) => void) => void;
    };
  }
}

export interface ElectronDisplay {
  id: number;
  label: string;
  bounds: { x: number; y: number; width: number; height: number };
  workArea: { x: number; y: number; width: number; height: number };
  isPrimary: boolean;
}

export interface SpotifyPlayerOptions {
  name: string;
  getOAuthToken: (cb: (token: string) => void) => void;
  volume?: number;
}

export interface SpotifyPlayer {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  addListener: (event: string, cb: (data: any) => void) => void;
  removeListener: (event: string, cb: (data: any) => void) => void;
  getCurrentState: () => Promise<SpotifyPlayerState | null>;
  setVolume: (volume: number) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  togglePlay: () => Promise<void>;
  seek: (position_ms: number) => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
}

export interface SpotifyPlayerState {
  context: {
    uri: string;
    metadata: any;
  };
  disallows: {
    pausing: boolean;
    peeking_next: boolean;
    peeking_prev: boolean;
    resuming: boolean;
    seeking: boolean;
    skipping_next: boolean;
    skipping_prev: boolean;
  };
  paused: boolean;
  position: number;
  repeat_mode: number;
  shuffle: boolean;
  track_window: {
    current_track: SpotifyTrack;
    previous_tracks: SpotifyTrack[];
    next_tracks: SpotifyTrack[];
  };
}

export interface SpotifyTrack {
  id: string;
  uri: string;
  type: string;
  linked_from: {
    uri: string;
    id: string;
  };
  media_type: string;
  name: string;
  duration_ms: number;
  artists: {
    name: string;
    uri: string;
  }[];
  album: {
    name: string;
    uri: string;
    images: { url: string }[];
  };
}

export interface SpotifyUserProfile {
  id: string;
  display_name: string;
  images: { url: string }[];
  product: string; // 'premium', 'free', etc.
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  images: { url: string }[];
  tracks: { total: number };
  uri: string;
}
