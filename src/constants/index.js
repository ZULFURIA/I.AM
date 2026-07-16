/* ---------------------------------------------------------------
   TOOL DEFINITIONS
   Research basis: the utilities most commonly reached for at home
   and in small business are calculators, unit converters, timers,
   checklists, note-taking, expense/budget tracking, tip splitting,
   health calculators, countdowns, word counting, and password
   generation. These twelve form the supported vocabulary.
----------------------------------------------------------------*/
import {
  Calculator, Ruler, Timer as TimerIcon, CheckSquare, StickyNote, Wallet,
  Percent, HeartPulse, PiggyBank, CalendarClock, Type as TypeIcon, KeyRound,
} from 'lucide-react';

export const TOOL_META = {
  calculator: { label: 'Calculator', icon: Calculator, addons: [
    { key: 'scientific', label: 'scientific functions' },
    { key: 'memory', label: 'memory (M+ / M- / MR)' },
  ]},
  converter: { label: 'Unit Converter', icon: Ruler, addons: [
    { key: 'weight', label: 'weight conversions' },
    { key: 'temperature', label: 'temperature conversions' },
    { key: 'volume', label: 'volume conversions' },
  ]},
  timer: { label: 'Timer', icon: TimerIcon, addons: [
    { key: 'stopwatch', label: 'stopwatch mode' },
    { key: 'laps', label: 'lap tracking' },
  ]},
  checklist: { label: 'Checklist', icon: CheckSquare, addons: [
    { key: 'categories', label: 'categories' },
    { key: 'dueDates', label: 'due dates' },
  ]},
  notes: { label: 'Notes', icon: StickyNote, addons: [
    { key: 'tags', label: 'tags' },
    { key: 'wordCount', label: 'live word count' },
  ]},
  expense: { label: 'Expense Tracker', icon: Wallet, addons: [
    { key: 'budgetLimit', label: 'monthly budget limit' },
    { key: 'categoryBreakdown', label: 'category breakdown' },
  ]},
  tip: { label: 'Tip Calculator', icon: Percent, addons: [
    { key: 'split', label: 'split between people' },
    { key: 'tax', label: 'tax before tip' },
  ]},
  health: { label: 'BMI Calculator', icon: HeartPulse, addons: [
    { key: 'bmr', label: 'calorie (BMR) estimate' },
  ]},
  budget: { label: 'Budget Planner', icon: PiggyBank, addons: [
    { key: 'savingsGoal', label: 'savings goal tracking' },
  ]},
  countdown: { label: 'Countdown', icon: CalendarClock, addons: [
    { key: 'multiple', label: 'multiple events' },
  ]},
  wordcount: { label: 'Word Counter', icon: TypeIcon, addons: [
    { key: 'readingTime', label: 'reading time estimate' },
  ]},
  password: { label: 'Password Generator', icon: KeyRound, addons: [
    { key: 'history', label: 'recent history' },
  ]},
};

/* ---------------------------------------------------------------
   CONSTANTS & MAGIC NUMBERS
----------------------------------------------------------------*/
// Animation timings (milliseconds)
export const ANIMATION = {
  SPIN_UP_DUR: 650,
  UNFOLD_DUR: 420,
  MAX_SPIN_SPEED: 1500,
  HOLD_LONG_THRESHOLD: 4000,
  COPY_FEEDBACK_DUR: 1200,
  HISTORY_LOOKUP_DUR: 150,
};

// Colors
export const COLORS = {
  bg: '#14181F',
  surface: '#1E252E',
  border: '#333B46',
  text: '#EDE9E0',
  hint: '#9AA3AE',
  muted: '#5A6270',
  dark: '#262E39',
  gold: '#D4A73D',
  teal: '#4F8A82',
  rust: '#C1503D',
  darkBg: '#0D1512',
  borderLight: '#4a2b26',
  accentBg: '#26313866',
};

// Units conversion factors
export const UNITS = {
  LENGTH: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  WEIGHT: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495 },
  VOLUME: { l: 1, ml: 0.001, gal: 3.78541, qt: 0.946353, cup: 0.24 },
};

// Health calculations
export const HEALTH = {
  BMI_UNDERWEIGHT: 18.5,
  BMI_NORMAL: 25,
  BMI_OVERWEIGHT: 30,
  FEMALE_BMR_CONSTANT: 161,
  MALE_BMR_CONSTANT: -5,
};

// Expense tracking
export const EXPENSE = {
  CATEGORIES: ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'],
  DEFAULT_LIMIT: '',
};

// Tip calculator defaults
export const TIP = {
  PERCENTAGES: [10, 15, 18, 20, 25],
  DEFAULT_PERCENT: 18,
};

// Password generator
export const PASSWORD = {
  DEFAULT_LENGTH: 16,
  MIN_LENGTH: 6,
  MAX_LENGTH: 32,
  HISTORY_SIZE: 5,
  SYMBOLS: '!@#$%^&*()_+-=',
};

// Reading time estimation
export const READING = {
  WORDS_PER_MINUTE: 200,
};

// UI sizing
export const UI = {
  HISTORY_MAX: 12,
  DECIMAL_PLACES: 4,
  MAX_WIDTH_SM: 320,
  MAX_WIDTH_MD: 360,
  MAX_WIDTH_LG: 420,
  MAX_WIDTH_XL: 480,
  MAX_WIDTH_APP: 560,
};

// Category colors for checklist
export const CATEGORY_COLORS = {
  Work: COLORS.teal,
  Personal: COLORS.gold,
  Urgent: COLORS.rust,
  Other: '#7A8390',
};

// Time calculation constants
export const TIME = {
  MS_PER_DAY: 86400000,
  MS_PER_HOUR: 3600000,
  MS_PER_MINUTE: 60000,
  MS_PER_SECOND: 1000,
};

// Tip calculation defaults
export const TIP_DEFAULTS = {
  DEFAULT_BILL: '',
  DEFAULT_TAX: '',
  DEFAULT_PEOPLE: 1,
};
