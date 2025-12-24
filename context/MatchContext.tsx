
import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { MatchState, Scene, Team, Penalty, INITIAL_PERIOD_LENGTH, MatchConfig, Player, GoalEvent, MatchProfile, BackgroundOption, TeamProfile, SponsorSlide, QuickMediaButton } from '../types';
import { storageService } from '../services/storageService';

export const BACKGROUNDS: BackgroundOption[] = [
  { id: 'stadium', name: 'Stadium Night', url: 'https://images.unsplash.com/photo-1516283997520-2214eb12030e?q=80&w=2670&auto=format&fit=crop', thumbnail: 'https://images.unsplash.com/photo-1516283997520-2214eb12030e?q=80&w=200&auto=format&fit=crop' },
  { id: 'red', name: 'Red Inferno', url: 'https://images.unsplash.com/photo-1505236273191-1dce886b01e9?q=80&w=2670&auto=format&fit=crop', thumbnail: 'https://images.unsplash.com/photo-1505236273191-1dce886b01e9?q=80&w=200&auto=format&fit=crop' },
  { id: 'blue', name: 'Blue Frost', url: 'https://images.unsplash.com/photo-1483032469466-b937c425697b?q=80&w=2670&auto=format&fit=crop', thumbnail: 'https://images.unsplash.com/photo-1483032469466-b937c425697b?q=80&w=200&auto=format&fit=crop' },
  { id: 'studio', name: 'Clean Dark', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2670&auto=format&fit=crop', thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=200&auto=format&fit=crop' },
  { id: 'concrete', name: 'Concrete', url: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?q=80&w=2680&auto=format&fit=crop', thumbnail: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?q=80&w=200&auto=format&fit=crop' },
];

const initialConfig: MatchConfig = {
  periodLength: INITIAL_PERIOD_LENGTH,
  totalPeriods: 3,
  hasOvertime: true,
  overtimeLength: 5 * 60,
  isSuddenDeath: true,
  hasBuzzerInterval: false,
  buzzerIntervalSeconds: 60,
  penaltyOptions: [120, 300],
  hasTimeout: true,
  intermissionLength: 15 * 60,
  autoGoalDuration: 15,
  autoPlayerOverlayDuration: 5
};

const initialState: MatchState = {
  matchConfig: initialConfig,
  timeRemaining: initialConfig.periodLength,
  period: 1,
  isOvertime: false,
  isClockRunning: false,
  isTimeoutActive: false,
  timeoutTeam: null,
  timeoutTimeRemaining: 30,
  homeTimeoutUsed: false,
  awayTimeoutUsed: false,
  activeScene: Scene.STANDBY,
  homeTeam: { id: 'HOME', name: 'Lag 1', shortName: 'L1', color: '#ef4444', logoUrl: '', score: 0, players: [] },
  awayTeam: { id: 'AWAY', name: 'Lag 2', shortName: 'L2', color: '#3b82f6', logoUrl: '', score: 0, players: [] },
  penalties: [],
  shots: { home: 0, away: 0 },
  goalEvents: [],
  profiles: [],
  teamLibrary: [],
  preMatchTimer: { isActive: false, timeRemaining: 15 * 60 },
  activeBackgroundId: BACKGROUNDS[0].id,
  sponsorSlides: [],
  activeRollId: 1,
  currentSlideIndex: 0,
  slideDuration: 10,
  overlayPlayer: null,
  playerPresentation: { isActive: false, teamId: null, currentIndex: 0, intervalSeconds: 5, selectedPlayerIds: [] },
  penaltyShootout: { isActive: false, homeShots: [], awayShots: [], currentRound: 5 },
  isOutputOpen: localStorage.getItem('arena_output_open') === 'true', // Auto-open if previously open
  lastActivityTimestamp: Date.now(),
  showAwayGoalScene: true, // Default to showing goal scene for away team
  homeMediaButtons: Array(6).fill(null).map((_, i) => ({ id: `h-btn-${i}`, label: `H-Media ${i + 1}`, type: 'IMAGE', url: '', hasAudio: false })),
  awayMediaButtons: Array(6).fill(null).map((_, i) => ({ id: `a-btn-${i}`, label: `B-Media ${i + 1}`, type: 'IMAGE', url: '', hasAudio: false })),
  activeMediaId: null,
  lastTransitionTimestamp: 0,
  lastTransitionType: null
};

type Action =
  | { type: 'START_MATCH' }
  | { type: 'END_MATCH' }
  | { type: 'TOGGLE_CLOCK' }
  | { type: 'TOGGLE_TIMEOUT'; payload?: { team: 'HOME' | 'AWAY' | null } }
  | { type: 'RESET_CLOCK' }
  | { type: 'SET_TIME'; payload: number }
  | { type: 'ADJUST_TIME'; payload: number }
  | { type: 'TICK' }
  | { type: 'SET_SCENE'; payload: Scene }
  | { type: 'ADD_GOAL_DETAILS'; payload: { team: 'HOME' | 'AWAY'; scorerId?: string; assistId?: string } }
  | { type: 'ADJUST_SCORE'; payload: { team: 'HOME' | 'AWAY'; amount: number } }
  | { type: 'ADD_SHOT'; payload: 'HOME' | 'AWAY' }
  | { type: 'REMOVE_SHOT'; payload: 'HOME' | 'AWAY' }
  | { type: 'SET_PERIOD'; payload: number }
  | { type: 'ADD_PENALTY'; payload: Penalty }
  | { type: 'REMOVE_PENALTY'; payload: string }
  | { type: 'SET_BACKGROUND'; payload: string }
  | { type: 'CYCLE_SLIDE' }
  | { type: 'SET_ACTIVE_ROLL'; payload: number }
  | { type: 'SET_SLIDE_DURATION'; payload: number }
  | { type: 'SET_OVERLAY_PLAYER'; payload: { player: Player; teamId: 'HOME' | 'AWAY' } | null }
  | { type: 'SYNC_STATE'; payload: MatchState }
  | { type: 'TOGGLE_OUTPUT_WINDOW'; payload: boolean }
  | { type: 'SYNC_TEAMS_FROM_DB'; payload: TeamProfile[] }
  | { type: 'SYNC_SPONSORS_FROM_DB'; payload: SponsorSlide[] }
  | { type: 'APPLY_TEAM_FROM_LIBRARY'; payload: { side: 'HOME' | 'AWAY'; teamId: string } }
  | { type: 'START_PLAYER_PRESENTATION'; payload: { teamId: 'HOME' | 'AWAY' } }
  | { type: 'STOP_PLAYER_PRESENTATION' }
  | { type: 'CYCLE_PLAYER_PRESENTATION' }
  | { type: 'SET_PRESENTATION_INTERVAL'; payload: number }
  | { type: 'TOGGLE_PLAYER_SELECTION'; payload: { playerId: string } }
  | { type: 'SELECT_ALL_PRESENTATION_PLAYERS'; payload: { teamId: 'HOME' | 'AWAY' } }
  | { type: 'CLEAR_PRESENTATION_PLAYERS' }
  | { type: 'SET_PREMATCH_TIMER'; payload: number }
  | { type: 'SET_PREMATCH_TIMER_ACTIVE'; payload: boolean }
  | { type: 'SET_PREMATCH_TARGET'; payload: string }
  | { type: 'UPDATE_CONFIG'; payload: Partial<MatchConfig> }
  | { type: 'SET_OVERTIME_MODE'; payload: { active: boolean; duration?: number } }
  | { type: 'START_PENALTY_SHOOTOUT' }
  | { type: 'UPDATE_PENALTY_SHOT'; payload: { team: 'HOME' | 'AWAY'; index: number; result: 'GOAL' | 'MISS' | null } }
  | { type: 'CHECK_SUDDEN_DEATH' }
  | { type: 'END_PENALTY_SHOOTOUT' }
  | { type: 'TOGGLE_AWAY_GOAL_SCENE' }
  | { type: 'SET_MEDIA_BUTTON_CONFIG'; payload: { teamId: 'HOME' | 'AWAY'; index: number; data: Partial<QuickMediaButton> } }
  | { type: 'CLEAR_MEDIA_BUTTON'; payload: { teamId: 'HOME' | 'AWAY'; index: number } }
  | { type: 'PLAY_MEDIA_BUTTON'; payload: string } // Id
  | { type: 'STOP_MEDIA_BUTTON' };

const matchReducer = (state: MatchState, action: Action): MatchState => {
  const stateWithActivity = (action.type !== 'TICK' && action.type !== 'SYNC_STATE') ? { ...state, lastActivityTimestamp: Date.now() } : state;

  switch (action.type) {
    case 'START_MATCH':
      return {
        ...stateWithActivity,
        activeScene: Scene.PRE_MATCH,
        isClockRunning: false,
        isTimeoutActive: false,
        timeoutTeam: null,
        homeTimeoutUsed: false,
        awayTimeoutUsed: false,
        timeRemaining: state.matchConfig.periodLength,
        period: 1,
        isOvertime: false,
        penalties: [],
        shots: { home: 0, away: 0 },
        goalEvents: [],
        preMatchTimer: { ...state.preMatchTimer, isActive: false }
      };
    // ... cases ...
    // ... cases ...
    case 'END_MATCH':
      return {
        ...initialState,
        teamLibrary: state.teamLibrary,
        profiles: state.profiles,
        sponsorSlides: state.sponsorSlides,
        activeRollId: state.activeRollId,
        activeBackgroundId: state.activeBackgroundId,
        slideDuration: state.slideDuration,
        isOutputOpen: state.isOutputOpen // Preserve window state
      };
    case 'TOGGLE_CLOCK':
      return { ...stateWithActivity, isClockRunning: !state.isClockRunning, isTimeoutActive: false, timeoutTeam: null, activeScene: state.activeScene === Scene.TIMEOUT ? Scene.GAME_ACTIVE : state.activeScene };
    case 'TOGGLE_TIMEOUT': {
      const team = action.payload?.team || null;
      if (team === null) {
        return { ...stateWithActivity, isTimeoutActive: false, timeoutTeam: null, activeScene: Scene.GAME_ACTIVE };
      }

      const isAlreadyUsed = team === 'HOME' ? state.homeTimeoutUsed : state.awayTimeoutUsed;
      if (isAlreadyUsed && !state.isTimeoutActive) return state;

      const isActivating = !state.isTimeoutActive || state.timeoutTeam !== team;

      return {
        ...stateWithActivity,
        isTimeoutActive: isActivating,
        timeoutTeam: isActivating ? team : null,
        timeoutTimeRemaining: 30,
        homeTimeoutUsed: team === 'HOME' ? true : state.homeTimeoutUsed,
        awayTimeoutUsed: team === 'AWAY' ? true : state.awayTimeoutUsed,
        isClockRunning: false,
        activeScene: isActivating ? Scene.TIMEOUT : Scene.GAME_ACTIVE
      };
    }
    case 'TICK': {
      let newState = { ...state };

      if (state.isClockRunning && !state.isTimeoutActive) {
        const nextTime = state.timeRemaining - 1;
        const updatedPenalties = state.penalties.map(p => ({ ...p, duration: p.duration - 1 })).filter(p => p.duration > 0);

        if (nextTime <= 0) {
          // TIME IS UP - CHECK TRANSITIONS
          if (state.activeScene === Scene.PAUSE) {
            // End of Pause -> Start Next Period (Clock Stopped)
            newState = {
              ...newState,
              activeScene: Scene.GAME_ACTIVE,
              period: state.period + 1,
              timeRemaining: state.matchConfig.periodLength,
              isClockRunning: false,
              penalties: updatedPenalties,
              lastTransitionTimestamp: Date.now(),
              lastTransitionType: 'PAUSE_END'
            };
          } else if (state.activeScene !== Scene.PRE_MATCH && state.activeScene !== Scene.STANDBY) {
            // End of Period -> Start Pause (Clock Running)
            newState = {
              ...newState,
              activeScene: Scene.PAUSE,
              timeRemaining: state.matchConfig.intermissionLength,
              isClockRunning: true,
              penalties: updatedPenalties,
              lastTransitionTimestamp: Date.now(),
              lastTransitionType: 'PERIOD_END'
            };
          } else {
            newState = { ...newState, timeRemaining: 0, penalties: updatedPenalties, isClockRunning: false };
          }
        } else {
          // Normal Tick
          newState = { ...newState, timeRemaining: nextTime, penalties: updatedPenalties };
        }
      }

      if (state.isTimeoutActive) {
        newState = { ...newState, timeoutTimeRemaining: Math.max(0, state.timeoutTimeRemaining - 1) };
      }

      if (state.preMatchTimer.isActive) {
        if (state.preMatchTimer.targetTime) {
          const now = new Date();
          const [hours, minutes] = state.preMatchTimer.targetTime.split(':').map(Number);
          const target = new Date();
          target.setHours(hours, minutes, 0, 0);
          const diffSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
          newState = { ...newState, preMatchTimer: { ...newState.preMatchTimer, timeRemaining: diffSeconds } };
        } else {
          const newPreTime = Math.max(0, state.preMatchTimer.timeRemaining - 1);
          newState = { ...newState, preMatchTimer: { ...newState.preMatchTimer, timeRemaining: newPreTime, isActive: newPreTime > 0 } };
        }
      }
      return newState;
    }
    case 'SET_SCENE':
      if (action.payload === Scene.PAUSE) {
        return { ...stateWithActivity, activeScene: Scene.PAUSE, isClockRunning: false, timeRemaining: state.matchConfig.intermissionLength };
      }
      return { ...stateWithActivity, activeScene: action.payload, isTimeoutActive: action.payload === Scene.TIMEOUT };
    case 'APPLY_TEAM_FROM_LIBRARY': {
      const { side, teamId } = action.payload;
      const libraryTeam = state.teamLibrary.find(t => t.id === teamId);
      if (!libraryTeam) return state;

      const newState = { ...stateWithActivity };
      const newTeamData: Team = {
        id: side,
        libraryId: libraryTeam.id,
        name: libraryTeam.name,
        internalName: libraryTeam.internalName,
        shortName: libraryTeam.shortName,
        color: libraryTeam.color,
        logoUrl: libraryTeam.logoUrl,
        score: 0,
        players: libraryTeam.players
      };

      // Helper to generate default buttons
      const generateDefaultButtons = (prefix: string, labelPrefix: string) =>
        Array(6).fill(null).map((_, i) => ({
          id: `${prefix}-btn-${i}`,
          label: `${labelPrefix}-Media ${i + 1}`,
          type: 'IMAGE' as const,
          url: '',
          hasAudio: false
        }));

      if (side === 'HOME') {
        newState.homeTeam = newTeamData;
        newState.homeMediaButtons = libraryTeam.mediaButtons && libraryTeam.mediaButtons.length === 6
          ? libraryTeam.mediaButtons
          : generateDefaultButtons('h', 'H');

        if (libraryTeam.matchConfig) {
          newState.matchConfig = { ...state.matchConfig, ...libraryTeam.matchConfig };
          newState.timeRemaining = libraryTeam.matchConfig.periodLength;
        }
      } else {
        newState.awayTeam = newTeamData;
        newState.awayMediaButtons = libraryTeam.mediaButtons && libraryTeam.mediaButtons.length === 6
          ? libraryTeam.mediaButtons
          : generateDefaultButtons('a', 'B');
      }
      return newState;
    }
    case 'UPDATE_CONFIG':
      return { ...stateWithActivity, matchConfig: { ...state.matchConfig, ...action.payload }, timeRemaining: action.payload.periodLength ?? state.timeRemaining };
    case 'SYNC_TEAMS_FROM_DB': return { ...state, teamLibrary: action.payload };
    case 'SYNC_SPONSORS_FROM_DB': return { ...state, sponsorSlides: action.payload };
    case 'SET_ACTIVE_ROLL': return { ...state, activeRollId: action.payload, currentSlideIndex: 0 };
    case 'CYCLE_SLIDE': {
      const slides = state.sponsorSlides.filter(s => s.rollId === state.activeRollId);
      return { ...state, currentSlideIndex: slides.length > 0 ? (state.currentSlideIndex + 1) % slides.length : 0 };
    }
    case 'SET_SLIDE_DURATION': return { ...state, slideDuration: action.payload };
    case 'SET_OVERLAY_PLAYER': return { ...stateWithActivity, overlayPlayer: action.payload };
    case 'SET_PERIOD': return { ...stateWithActivity, period: Math.max(1, action.payload), timeRemaining: state.matchConfig.periodLength, isOvertime: false };
    case 'SET_OVERTIME_MODE': return { ...stateWithActivity, isOvertime: action.payload.active, timeRemaining: action.payload.duration ?? state.timeRemaining, isClockRunning: false };
    case 'ADJUST_TIME': {
      const adjustment = action.payload;
      const updatedPenaltiesAdjusted = state.penalties.map(p => {
        const newDuration = Math.min(
          p.originalDuration,
          Math.max(0, p.duration + adjustment)
        );
        return { ...p, duration: newDuration };
      });
      return {
        ...stateWithActivity,
        timeRemaining: Math.max(0, state.timeRemaining + adjustment),
        penalties: updatedPenaltiesAdjusted
      };
    }
    case 'ADD_PENALTY':
      return {
        ...stateWithActivity,
        penalties: [...state.penalties, { ...action.payload, originalDuration: action.payload.duration }]
      };
    case 'REMOVE_PENALTY': return { ...stateWithActivity, penalties: state.penalties.filter(p => p.id !== action.payload) };
    case 'ADD_SHOT': return { ...stateWithActivity, shots: { ...state.shots, [action.payload.toLowerCase()]: state.shots[action.payload.toLowerCase() as 'home' | 'away'] + 1 } };
    case 'REMOVE_SHOT': return { ...stateWithActivity, shots: { ...state.shots, [action.payload.toLowerCase()]: Math.max(0, state.shots[action.payload.toLowerCase() as 'home' | 'away'] - 1) } };
    case 'ADD_GOAL_DETAILS': {
      const { team } = action.payload;
      const isHome = team === 'HOME';
      return {
        ...stateWithActivity,
        homeTeam: { ...state.homeTeam, score: isHome ? state.homeTeam.score + 1 : state.homeTeam.score },
        awayTeam: { ...state.awayTeam, score: !isHome ? state.awayTeam.score + 1 : state.awayTeam.score },
        activeScene: isHome ? Scene.GOAL_HOME : Scene.GOAL_AWAY,
        isClockRunning: false // Auto-stop clock on goal
      };
    }
    case 'ADJUST_SCORE': {
      const { team, amount } = action.payload;
      const isHome = team === 'HOME';
      return {
        ...stateWithActivity,
        homeTeam: { ...state.homeTeam, score: isHome ? Math.max(0, state.homeTeam.score + amount) : state.homeTeam.score },
        awayTeam: { ...state.awayTeam, score: !isHome ? Math.max(0, state.awayTeam.score + amount) : state.awayTeam.score },
        isClockRunning: amount > 0 ? false : state.isClockRunning // Auto-stop clock if score increases manually
      };
    }
    case 'SYNC_STATE': return action.payload;
    case 'TOGGLE_OUTPUT_WINDOW':
      localStorage.setItem('arena_output_open', String(action.payload));
      return { ...stateWithActivity, isOutputOpen: action.payload };
    case 'START_PLAYER_PRESENTATION': {
      const team = action.payload.teamId === 'HOME' ? state.homeTeam : state.awayTeam;
      let sorted = [...team.players].sort((a, b) => (parseInt(a.number) || 0) - (parseInt(b.number) || 0));
      if (state.playerPresentation.selectedPlayerIds.length > 0) sorted = sorted.filter(p => state.playerPresentation.selectedPlayerIds.includes(p.id));

      return {
        ...stateWithActivity,
        playerPresentation: { ...state.playerPresentation, isActive: true, teamId: action.payload.teamId, currentIndex: 0 },
        overlayPlayer: sorted.length > 0 ? { player: sorted[0], teamId: action.payload.teamId } : null
      };
    }
    case 'STOP_PLAYER_PRESENTATION': return { ...stateWithActivity, playerPresentation: { ...state.playerPresentation, isActive: false }, overlayPlayer: null };
    case 'SET_PRESENTATION_INTERVAL': return { ...stateWithActivity, playerPresentation: { ...state.playerPresentation, intervalSeconds: action.payload } };
    case 'TOGGLE_PLAYER_SELECTION': {
      const current = state.playerPresentation.selectedPlayerIds;
      const isSelected = current.includes(action.payload.playerId);
      return { ...stateWithActivity, playerPresentation: { ...state.playerPresentation, selectedPlayerIds: isSelected ? current.filter(id => id !== action.payload.playerId) : [...current, action.payload.playerId] } };
    }
    case 'SELECT_ALL_PRESENTATION_PLAYERS': return { ...stateWithActivity, playerPresentation: { ...state.playerPresentation, selectedPlayerIds: (action.payload.teamId === 'HOME' ? state.homeTeam : state.awayTeam).players.map(p => p.id) } };
    case 'CLEAR_PRESENTATION_PLAYERS': return { ...stateWithActivity, playerPresentation: { ...state.playerPresentation, selectedPlayerIds: [] } };
    case 'SET_PREMATCH_TIMER': return { ...stateWithActivity, preMatchTimer: { ...state.preMatchTimer, timeRemaining: action.payload, targetTime: undefined } };
    case 'SET_PREMATCH_TIMER_ACTIVE': return { ...stateWithActivity, preMatchTimer: { ...state.preMatchTimer, isActive: action.payload } };
    case 'SET_PREMATCH_TARGET': return { ...stateWithActivity, preMatchTimer: { ...state.preMatchTimer, targetTime: action.payload, isActive: true } };
    case 'CYCLE_PLAYER_PRESENTATION': {
      const team = state.playerPresentation.teamId === 'HOME' ? state.homeTeam : state.awayTeam;
      let sorted = [...team.players].sort((a, b) => (parseInt(a.number) || 0) - (parseInt(b.number) || 0));
      if (state.playerPresentation.selectedPlayerIds.length > 0) sorted = sorted.filter(p => state.playerPresentation.selectedPlayerIds.includes(p.id));
      const nextIndex = state.playerPresentation.currentIndex + 1;
      if (nextIndex >= sorted.length) return { ...state, playerPresentation: { ...state.playerPresentation, isActive: false }, overlayPlayer: null };
      return { ...state, playerPresentation: { ...state.playerPresentation, currentIndex: nextIndex }, overlayPlayer: { player: sorted[nextIndex], teamId: state.playerPresentation.teamId! } };
    }
    case 'SET_BACKGROUND': return { ...state, activeBackgroundId: action.payload };

    /* PENALTY SHOOTOUT REDUCERS */
    case 'START_PENALTY_SHOOTOUT':
      return {
        ...stateWithActivity,
        penaltyShootout: {
          isActive: true,
          homeShots: Array(5).fill(null),
          awayShots: Array(5).fill(null),
          currentRound: 5
        }
      };

    case 'UPDATE_PENALTY_SHOT': {
      const { team, index, result } = action.payload;
      const key = team === 'HOME' ? 'homeShots' : 'awayShots';
      const currentShots = [...state.penaltyShootout[key]];

      // Expand array if index is out of bounds (should happen via sudden death check, but safety check)
      if (index >= currentShots.length) {
        currentShots.length = index + 1;
        currentShots.fill(null, state.penaltyShootout[key].length);
      }

      currentShots[index] = result;

      return {
        ...stateWithActivity,
        penaltyShootout: {
          ...state.penaltyShootout,
          [key]: currentShots
        }
      };
    }

    case 'CHECK_SUDDEN_DEATH': {
      if (!state.penaltyShootout.isActive) return state;

      const homeValid = state.penaltyShootout.homeShots.filter(s => s !== null).length;
      const awayValid = state.penaltyShootout.awayShots.filter(s => s !== null).length;

      // Ensure we have completed the current set of rounds
      if (homeValid < state.penaltyShootout.currentRound || awayValid < state.penaltyShootout.currentRound) return state;

      const homeGoals = state.penaltyShootout.homeShots.filter(s => s === 'GOAL').length;
      const awayGoals = state.penaltyShootout.awayShots.filter(s => s === 'GOAL').length;

      if (homeGoals === awayGoals) {
        // Tied after full round -> Add one more shot
        return {
          ...stateWithActivity,
          penaltyShootout: {
            ...state.penaltyShootout,
            currentRound: state.penaltyShootout.currentRound + 1,
            homeShots: [...state.penaltyShootout.homeShots, null],
            awayShots: [...state.penaltyShootout.awayShots, null]
          }
        };
      }
      return state;
    }

    case 'END_PENALTY_SHOOTOUT':
      return {
        ...stateWithActivity,
        penaltyShootout: { isActive: false, homeShots: [], awayShots: [], currentRound: 5 }
      };

    case 'TOGGLE_AWAY_GOAL_SCENE':
      return { ...stateWithActivity, showAwayGoalScene: !state.showAwayGoalScene };

    case 'SET_MEDIA_BUTTON_CONFIG': {
      const { teamId, index, data } = action.payload;
      const key = teamId === 'HOME' ? 'homeMediaButtons' : 'awayMediaButtons';
      const newButtons = [...state[key]];
      if (index >= 0 && index < newButtons.length) {
        newButtons[index] = { ...newButtons[index], ...data };
      }
      return { ...stateWithActivity, [key]: newButtons };
    }

    case 'CLEAR_MEDIA_BUTTON': {
      const { teamId, index } = action.payload;
      const key = teamId === 'HOME' ? 'homeMediaButtons' : 'awayMediaButtons';
      const newButtons = [...state[key]];
      if (index >= 0 && index < newButtons.length) {
        // Reset to default
        newButtons[index] = {
          id: `${teamId === 'HOME' ? 'h' : 'a'}-btn-${index}`,
          label: `${teamId === 'HOME' ? 'H' : 'B'}-Media ${index + 1}`,
          type: 'IMAGE',
          url: '',
          hasAudio: false
        };
      }
      return { ...stateWithActivity, [key]: newButtons };
    }

    case 'PLAY_MEDIA_BUTTON':
      return { ...stateWithActivity, activeMediaId: action.payload, activeScene: Scene.GAME_ACTIVE }; // Overlay on top of Game Active

    case 'STOP_MEDIA_BUTTON':
      return { ...stateWithActivity, activeMediaId: null };

    default: return state;
  }
};

interface MatchContextProps { state: MatchState; dispatch: React.Dispatch<Action>; }
const MatchContext = createContext<MatchContextProps | undefined>(undefined);

export const MatchProvider: React.FC<{ children: React.ReactNode; isSlave?: boolean }> = ({ children, isSlave = false }) => {
  const [state, dispatch] = useReducer(matchReducer, initialState);
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Load data from local storage
  useEffect(() => {
    const loadData = async () => {
      try {
        const teams = await storageService.getTeams();
        dispatch({ type: 'SYNC_TEAMS_FROM_DB', payload: teams });

        const sponsors = await storageService.getSponsors();
        dispatch({ type: 'SYNC_SPONSORS_FROM_DB', payload: sponsors });
      } catch (err: any) {
        console.error("Failed to load local data", err);
        alert(`Kunne ikke laste database: ${err?.message || err}`);
      }
    };

    loadData();

    // Listen for changes from other windows
    storageService.onDataChange((type) => {
      if (type === 'TEAMS') {
        storageService.getTeams().then(teams => dispatch({ type: 'SYNC_TEAMS_FROM_DB', payload: teams }));
      } else if (type === 'SPONSORS') {
        storageService.getSponsors().then(sponsors => dispatch({ type: 'SYNC_SPONSORS_FROM_DB', payload: sponsors }));
      }
    });
  }, []);

  useEffect(() => {
    let interval: any;
    if (state.isClockRunning || state.preMatchTimer.isActive || state.isTimeoutActive) {
      interval = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    }
    return () => clearInterval(interval);
  }, [state.isClockRunning, state.preMatchTimer.isActive, state.isTimeoutActive]);


  useEffect(() => {
    let interval: any;
    if (state.playerPresentation.isActive) {
      interval = setInterval(() => dispatch({ type: 'CYCLE_PLAYER_PRESENTATION' }), state.playerPresentation.intervalSeconds * 1000);
    }
    return () => clearInterval(interval);
  }, [state.playerPresentation.isActive, state.playerPresentation.intervalSeconds]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('arena_control_channel');
    channelRef.current = channel;
    channel.onmessage = (event) => { if (event.data?.type === 'STATE_UPDATE' && isSlave) dispatch({ type: 'SYNC_STATE', payload: event.data.state }); };
    return () => channel.close();
  }, [isSlave]);

  useEffect(() => { if (!isSlave && channelRef.current) channelRef.current.postMessage({ type: 'STATE_UPDATE', state }); }, [state, isSlave]);

  // --- PERSISTENCE FOR TEAM MEDIA ---
  // Save Home Media Buttons when they change, if a library team is loaded
  useEffect(() => {
    if (state.homeTeam.libraryId) {
      const libraryTeam = state.teamLibrary.find(t => t.id === state.homeTeam.libraryId);
      if (libraryTeam && JSON.stringify(libraryTeam.mediaButtons) !== JSON.stringify(state.homeMediaButtons)) {
        console.log("Saving updated home media buttons for team:", libraryTeam.name);
        storageService.saveTeam({ ...libraryTeam, mediaButtons: state.homeMediaButtons });
      }
    }
  }, [state.homeMediaButtons, state.homeTeam.libraryId, state.teamLibrary]);

  // Save Away Media Buttons when they change, if a library team is loaded
  useEffect(() => {
    if (state.awayTeam.libraryId) {
      const libraryTeam = state.teamLibrary.find(t => t.id === state.awayTeam.libraryId);
      if (libraryTeam && JSON.stringify(libraryTeam.mediaButtons) !== JSON.stringify(state.awayMediaButtons)) {
        console.log("Saving updated away media buttons for team:", libraryTeam.name);
        storageService.saveTeam({ ...libraryTeam, mediaButtons: state.awayMediaButtons });
      }
    }
  }, [state.awayMediaButtons, state.awayTeam.libraryId, state.teamLibrary]);

  return <MatchContext.Provider value={{ state, dispatch }}>{children}</MatchContext.Provider>;
};

export const useMatch = () => {
  const context = useContext(MatchContext);
  if (!context) throw new Error('useMatch must be used within a MatchProvider');
  return context;
};
