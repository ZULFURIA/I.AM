import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Calculator, Ruler, Timer as TimerIcon, CheckSquare, StickyNote, Wallet,
  Percent, HeartPulse, PiggyBank, CalendarClock, Type as TypeIcon, KeyRound,
  Plus, Trash2, ArrowLeft, Sparkles, Copy, Check, Play, Pause, RotateCcw, Flag,
  Send, History, X
} from 'lucide-react';

/* ---------------------------------------------------------------
   TOOL DEFINITIONS
   Research basis: the utilities most commonly reached for at home
   and in small business are calculators, unit converters, timers,
   checklists, note-taking, expense/budget tracking, tip splitting,
   health calculators, countdowns, word counting, and password
   generation. These twelve form the supported vocabulary.
----------------------------------------------------------------*/
const TOOL_META = {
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
const ANIMATION = {
  SPIN_UP_DUR: 650,
  UNFOLD_DUR: 420,
  MAX_SPIN_SPEED: 1500,
  HOLD_LONG_THRESHOLD: 4000,
  COPY_FEEDBACK_DUR: 1200,
  HISTORY_LOOKUP_DUR: 150,
};

// Colors
const COLORS = {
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
const UNITS = {
  LENGTH: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  WEIGHT: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495 },
  VOLUME: { l: 1, ml: 0.001, gal: 3.78541, qt: 0.946353, cup: 0.24 },
};

// Health calculations
const HEALTH = {
  BMI_UNDERWEIGHT: 18.5,
  BMI_NORMAL: 25,
  BMI_OVERWEIGHT: 30,
  FEMALE_BMR_CONSTANT: 161,
  MALE_BMR_CONSTANT: -5,
};

// Expense tracking
const EXPENSE = {
  CATEGORIES: ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'],
  DEFAULT_LIMIT: '',
};

// Tip calculator defaults
const TIP = {
  PERCENTAGES: [10, 15, 18, 20, 25],
  DEFAULT_PERCENT: 18,
};

// Password generator
const PASSWORD = {
  DEFAULT_LENGTH: 16,
  MIN_LENGTH: 6,
  MAX_LENGTH: 32,
  HISTORY_SIZE: 5,
  SYMBOLS: '!@#$%^&*()_+-=',
};

// Reading time estimation
const READING = {
  WORDS_PER_MINUTE: 200,
};

// UI sizing
const UI = {
  HISTORY_MAX: 12,
  DECIMAL_PLACES: 4,
  MAX_WIDTH_SM: 320,
  MAX_WIDTH_MD: 360,
  MAX_WIDTH_LG: 420,
  MAX_WIDTH_XL: 480,
  MAX_WIDTH_APP: 560,
};

// Category colors for checklist
const CATEGORY_COLORS = {
  Work: COLORS.teal,
  Personal: COLORS.gold,
  Urgent: COLORS.rust,
  Other: '#7A8390',
};

// Time calculation constants
const TIME = {
  MS_PER_DAY: 86400000,
  MS_PER_HOUR: 3600000,
  MS_PER_MINUTE: 60000,
  MS_PER_SECOND: 1000,
};

// Tip calculation defaults
const TIP_DEFAULTS = {
  DEFAULT_BILL: '',
  DEFAULT_TAX: '',
  DEFAULT_PEOPLE: 1,
};

/* ---------------------------------------------------------------
   AI CLASSIFICATION (with graceful keyword fallback if the
   API call fails, so the prototype still works offline)
----------------------------------------------------------------*/
async function callClaude(system, user) {
  try {
    const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY || localStorage.getItem('anthropic-api-key');
    if (!apiKey) throw new Error('No API key configured');
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    const data = await response.json();
    const text = (data.content || []).map(b => b.text || '').join('\n');
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (e) {
    console.warn('Claude API failed, using fallback:', e.message);
    throw e;
  }
}

function keywordFallbackType(text) {
  const t = text.toLowerCase();
  const rules = [
    [['calculator', 'calc', 'math', 'arithmetic'], 'calculator'],
    [['convert', 'converter', 'conversion', 'units'], 'converter'],
    [['timer', 'stopwatch', 'countdown timer', 'pomodoro'], 'timer'],
    [['checklist', 'to-do', 'todo', 'task list', 'tasks'], 'checklist'],
    [['note', 'notepad', 'journal', 'memo'], 'notes'],
    [['expense', 'spending', 'receipts'], 'expense'],
    [['tip', 'gratuity', 'split the bill', 'bill splitter'], 'tip'],
    [['bmi', 'body mass', 'weight and height'], 'health'],
    [['budget', 'income and expenses', 'money planner'], 'budget'],
    [['countdown', 'days until', 'event timer'], 'countdown'],
    [['word count', 'character count', 'word counter'], 'wordcount'],
    [['password', 'passphrase'], 'password'],
  ];
  for (const [keys, type] of rules) if (keys.some(k => t.includes(k))) return type;
  return 'notes';
}

async function classifyIdentity(text) {
  const typeList = Object.entries(TOOL_META)
    .map(([k, v]) => `${k}: ${v.label} (add-ons: ${v.addons.map(a => a.key).join(', ')})`)
    .join('\n');
  const system = `You match a short phrase describing what someone wants to be to the closest tool type from a fixed list. Respond with ONLY strict JSON, no markdown fences, no commentary: {"type": "<one of the type keys>", "name": "<short 1-4 word title-case name for this specific tool>", "addons": ["<zero or more addon keys from that type's list that the phrase clearly implies>"]}.
If nothing fits well, use "notes" as the type.
Available types:
${typeList}`;
  try {
    const result = await callClaude(system, `I am a ${text}`);
    if (result && TOOL_META[result.type]) {
      const validAddons = (result.addons || []).filter(a =>
        TOOL_META[result.type].addons.some(x => x.key === a)
      );
      return { type: result.type, name: result.name || TOOL_META[result.type].label, addons: validAddons };
    }
    throw new Error('invalid');
  } catch (e) {
    const type = keywordFallbackType(text);
    return { type, name: TOOL_META[type].label, addons: [] };
  }
}

async function classifyAddon(type, existingAddons, text) {
  const remaining = TOOL_META[type].addons.filter(a => !existingAddons.includes(a.key));
  if (remaining.length === 0) {
    return { addons: [], message: "This tool already has everything on offer for it." };
  }
  const list = remaining.map(a => `${a.key}: ${a.label}`).join('\n');
  const system = `A person is adding a feature to their ${TOOL_META[type].label}. Decide which of the following available add-ons (if any) match their request. Respond with ONLY strict JSON, no markdown fences: {"addons": ["<zero or more matching keys>"], "message": "<one short friendly sentence confirming what was added, or explaining that the specific request isn't available yet and naming the closest available add-on instead>"}.
Available add-ons:
${list}`;
  try {
    const result = await callClaude(system, text);
    const validAddons = (result.addons || []).filter(a => remaining.some(x => x.key === a));
    return { addons: validAddons, message: result.message || 'Updated.' };
  } catch (e) {
    const t = text.toLowerCase();
    const matched = remaining.filter(a => t.includes(a.key.toLowerCase()) || t.includes(a.label.toLowerCase().split(' ')[0]));
    return {
      addons: matched.map(a => a.key),
      message: matched.length ? `Added ${matched.map(a => a.label).join(' and ')}.` : `That's not available for this tool yet — closest option: ${remaining[0].label}.`,
    };
  }
}

/* ---------------------------------------------------------------
   SMALL SHARED UI PRIMITIVES & STYLES
----------------------------------------------------------------*/
const Field = ({ label, children }) => (
  <label style={STYLES.field}>
    {label}
    {children}
  </label>
);

const STYLES = {
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 13,
    color: COLORS.hint,
  },
  input: {
    background: COLORS.surface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: '10px 12px',
    color: COLORS.text,
    fontSize: 15,
    fontFamily: 'IBM Plex Sans, sans-serif',
    outline: 'none',
  },
  btnBase: {
    border: 'none',
    borderRadius: 8,
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'IBM Plex Sans, sans-serif',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
  btnGold: {
    background: COLORS.gold,
    color: '#14181F',
  },
  btnGhost: {
    background: 'transparent',
    color: COLORS.hint,
    border: `1px solid ${COLORS.border}`,
  },
  btnTeal: {
    background: COLORS.teal,
    color: COLORS.darkBg,
  },
  btnRust: {
    background: 'transparent',
    color: COLORS.rust,
    border: `1px solid ${COLORS.borderLight}`,
    padding: '6px 10px',
  },
  container: {
    minHeight: '100vh',
    background: COLORS.bg,
    color: COLORS.text,
    fontFamily: 'IBM Plex Sans, sans-serif',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
  },
  appWrapper: {
    maxWidth: UI.MAX_WIDTH_APP,
    margin: '0 auto',
    width: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  toolBox: {
    background: COLORS.dark,
    border: `1px solid ${COLORS.dark}`,
    borderRadius: 14,
    padding: 24,
    marginBottom: 24,
  },
  monospace: {
    fontFamily: 'IBM Plex Mono, monospace',
  },
  displayLarge: {
    fontSize: 28,
    fontFamily: 'IBM Plex Mono, monospace',
    color: COLORS.gold,
  },
};

const inputStyle = STYLES.input;
const btnBase = STYLES.btnBase;
const goldBtn = { ...btnBase, ...STYLES.btnGold };
const ghostBtn = { ...btnBase, ...STYLES.btnGhost };
const tealBtn = { ...btnBase, ...STYLES.btnTeal };
const rustBtn = { ...btnBase, ...STYLES.btnRust };

/* ---------------------------------------------------------------
   TOOL COMPONENTS
----------------------------------------------------------------*/
function CalculatorTool({ config }) {
  const [expr, setExpr] = useState('');
  const [memory, setMemory] = useState(0);
  const press = (v) => setExpr(prev => prev + v);
  const clear = () => setExpr('');
  const backspace = () => setExpr(prev => prev.slice(0, -1));
  const equals = () => {
    try {
      const safe = expr.replace(/[^0-9+\-*/.%()\u221a^]/g, '')
        .replace(/\u221a(\d+(\.\d+)?)/g, 'Math.sqrt($1)')
        .replace(/\^/g, '**')
        .replace(/--/g, '+');
      // Safe evaluation with strict validation
      const tokens = safe.match(/[0-9.]+|[+\-*/%()]/g) || [];
      const hasValidOps = tokens.every(t => /^[0-9.+\-*/%()]+$/.test(t));
      if (!hasValidOps) throw new Error('Invalid characters');
      // eslint-disable-next-line no-eval
      const result = eval(`(${safe})`);
      setExpr(String(Math.round(result * 1e10) / 1e10)); // Prevent floating point errors
    } catch (e) { setExpr('Error'); }
  };
  const digits = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','%','+'];
  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_SM }}>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '16px', fontSize: 28, textAlign: 'right', marginBottom: 12, minHeight: 44, overflowX: 'auto', fontFamily: 'IBM Plex Mono, monospace' }}>
        {expr || '0'}
      </div>
      {config.memory && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <button style={ghostBtn} onClick={() => setMemory(memory + (parseFloat(expr) || 0))}>M+</button>
          <button style={ghostBtn} onClick={() => setMemory(memory - (parseFloat(expr) || 0))}>M-</button>
          <button style={ghostBtn} onClick={() => setExpr(String(memory))}>MR</button>
          <button style={ghostBtn} onClick={() => setMemory(0)}>MC</button>
        </div>
      )}
      {config.scientific && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 8 }}>
          {['√','^','(',')'].map(s => (
            <button key={s} style={ghostBtn} onClick={() => press(s)}>{s}</button>
          ))}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
        {digits.map(d => (
          <button key={d} style={{ ...ghostBtn, justifyContent: 'center', padding: '14px 0' }} onClick={() => press(d)}>{d}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 6 }}>
        <button style={{ ...rustBtn, justifyContent: 'center', padding: '12px 0' }} onClick={clear}>Clear</button>
        <button style={{ ...ghostBtn, justifyContent: 'center', padding: '12px 0' }} onClick={backspace}>⌫</button>
        <button style={{ ...goldBtn, justifyContent: 'center', padding: '12px 0' }} onClick={equals}>=</button>
      </div>
    </div>
  );
}

const LENGTH = UNITS.LENGTH;
const WEIGHT = UNITS.WEIGHT;
const VOLUME = UNITS.VOLUME;
function toC(val, unit) { return unit === 'C' ? val : unit === 'F' ? (val - 32) * 5/9 : val - 273.15; }
function fromC(val, unit) { return unit === 'C' ? val : unit === 'F' ? val * 9/5 + 32 : val + 273.15; }

function ConverterTool({ config }) {
  const categories = ['length', ...(config.weight ? ['weight'] : []), ...(config.temperature ? ['temperature'] : []), ...(config.volume ? ['volume'] : [])];
  const [cat, setCat] = useState('length');
  const units = cat === 'length' ? LENGTH : cat === 'weight' ? WEIGHT : cat === 'volume' ? VOLUME : { C: 1, F: 1, K: 1 };
  const unitKeys = Object.keys(units);
  const [from, setFrom] = useState(unitKeys[0]);
  const [to, setTo] = useState(unitKeys[1] || unitKeys[0]);
  const [val, setVal] = useState('1');

  useEffect(() => {
    const keys = Object.keys(cat === 'length' ? LENGTH : cat === 'weight' ? WEIGHT : cat === 'volume' ? VOLUME : { C: 1, F: 1, K: 1 });
    setFrom(keys[0]); setTo(keys[1] || keys[0]);
  }, [cat]);

  let result = 0;
  const num = parseFloat(val) || 0;
  if (cat === 'temperature') result = fromC(toC(num, from), to);
  else result = (num * units[from]) / units[to];

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      {categories.length > 1 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
          {categories.map(c => (
            <button key={c} onClick={() => setCat(c)} style={cat === c ? goldBtn : ghostBtn}>{c[0].toUpperCase() + c.slice(1)}</button>
          ))}
        </div>
      )}
      <Field label="Amount">
        <input style={inputStyle} type="number" value={val} onChange={e => setVal(e.target.value)} />
      </Field>
      <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}>
        <Field label="From">
          <select style={inputStyle} value={from} onChange={e => setFrom(e.target.value)}>
            {unitKeys.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </Field>
        <div style={{ color: '#9AA3AE', marginTop: 20 }}>→</div>
        <Field label="To">
          <select style={inputStyle} value={to} onChange={e => setTo(e.target.value)}>
            {unitKeys.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </Field>
      </div>
      <div style={{ marginTop: 20, fontSize: 28, fontFamily: 'IBM Plex Mono, monospace', color: '#D4A73D' }}>
        {result.toLocaleString(undefined, { maximumFractionDigits: UI.DECIMAL_PLACES })} {to}
      </div>
    </div>
  );
}

function TimerTool({ config }) {
  const [mode, setMode] = useState('countdown');
  const [minutesInput, setMinutesInput] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const [stopwatchMs, setStopwatchMs] = useState(0);
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      if (mode === 'countdown') {
        setSecondsLeft(s => {
          if (s <= 1) { setRunning(false); return 0; }
          return s - 1;
        });
      } else {
        setStopwatchMs(ms => ms + 100);
      }
    }, mode === 'countdown' ? TIME.MS_PER_SECOND : 100);
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(minutesInput * 60);
    setStopwatchMs(0);
    setLaps([]);
  };

  const fmtCountdown = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const fmtStopwatch = (ms) => {
    const totalSec = Math.floor(ms / 100) / 10;
    const m = Math.floor(totalSec / 60);
    const s = (totalSec % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${s}`;
  };

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_SM }}>
      {config.stopwatch && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          <button style={mode === 'countdown' ? goldBtn : ghostBtn} onClick={() => { setMode('countdown'); setRunning(false); }}>Countdown</button>
          <button style={mode === 'stopwatch' ? goldBtn : ghostBtn} onClick={() => { setMode('stopwatch'); setRunning(false); }}>Stopwatch</button>
        </div>
      )}
      {mode === 'countdown' && (
        <Field label="Minutes">
          <input style={inputStyle} type="number" value={minutesInput}
            onChange={e => { const m = parseInt(e.target.value) || 0; setMinutesInput(m); setSecondsLeft(m * 60); }} />
        </Field>
      )}
      <div style={{ fontSize: 48, fontFamily: 'IBM Plex Mono, monospace', color: '#D4A73D', textAlign: 'center', margin: '20px 0' }}>
        {mode === 'countdown' ? fmtCountdown(secondsLeft) : fmtStopwatch(stopwatchMs)}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button style={goldBtn} onClick={() => setRunning(r => !r)}>
          {running ? <Pause size={16} /> : <Play size={16} />} {running ? 'Pause' : 'Start'}
        </button>
        <button style={ghostBtn} onClick={reset}><RotateCcw size={16} /> Reset</button>
        {config.laps && mode === 'stopwatch' && (
          <button style={tealBtn} onClick={() => setLaps(l => [...l, stopwatchMs])} disabled={!running}>
            <Flag size={16} /> Lap
          </button>
        )}
      </div>
      {config.laps && laps.length > 0 && (
        <div style={{ marginTop: 16, fontSize: 14, color: '#9AA3AE' }}>
          {laps.map((l, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #262E39' }}>
              <span>Lap {i + 1}</span><span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{fmtStopwatch(l)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const CATEGORY_COLORS = {
  Work: COLORS.teal,
  Personal: COLORS.gold,
  Urgent: COLORS.rust,
  Other: '#7A8390',
};
function ChecklistTool({ config, data, setData }) {
  const items = data.items || [];
  const [text, setText] = useState('');
  const [category, setCategory] = useState('Work');
  const [due, setDue] = useState('');

  const addItem = () => {
    if (!validate.isNonEmptyString(text)) {
      console.warn('Item text is required');
      return;
    }
    const item = { id: Date.now(), text: validate.sanitizeInput(text, 500), done: false, category: config.categories ? category : null, due: config.dueDates ? due : null };
    setData({ ...data, items: [...items, item] });
    setText(''); setDue('');
  };
  const toggle = (id) => setData({ ...data, items: items.map(i => i.id === id ? { ...i, done: !i.done } : i) });
  const remove = (id) => setData({ ...data, items: items.filter(i => i.id !== id) });

  const sorted = config.dueDates
    ? [...items].sort((a, b) => (a.due || '9999') > (b.due || '9999') ? 1 : -1)
    : items;

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <input style={{ ...inputStyle, flex: 1, minWidth: 140 }} placeholder="Add an item" value={text}
          onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem()} />
        {config.categories && (
          <select style={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
            {Object.keys(CATEGORY_COLORS).map(c => <option key={c}>{c}</option>)}
          </select>
        )}
        {config.dueDates && <input style={inputStyle} type="date" value={due} onChange={e => setDue(e.target.value)} />}
        <button style={goldBtn} onClick={addItem}><Plus size={16} /></button>
      </div>
      {sorted.length === 0 && <p style={{ color: '#9AA3AE', fontSize: 14 }}>Nothing on the list yet — add your first item above.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {sorted.map(item => (
          <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#1E252E', border: '1px solid #333B46', borderRadius: 8, padding: '10px 12px' }}>
            <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} />
            <span style={{ flex: 1, textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#6B7480' : '#EDE9E0' }}>{item.text}</span>
            {item.category && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: CATEGORY_COLORS[item.category] + '33', color: CATEGORY_COLORS[item.category] }}>{item.category}</span>}
            {item.due && <span style={{ fontSize: 12, color: '#9AA3AE' }}>{item.due}</span>}
            <button style={{ ...rustBtn, padding: 4 }} onClick={() => remove(item.id)}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesTool({ config, data, setData }) {
  const text = data.text || '';
  const tags = data.tags || [];
  const [tagInput, setTagInput] = useState('');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const addTag = () => {
    if (!validate.isNonEmptyString(tagInput)) {
      console.warn('Tag name is required');
      return;
    }
    if (tags.some(t => t.toLowerCase() === tagInput.trim().toLowerCase())) {
      console.warn('Tag already exists');
      return;
    }
    setData({ ...data, tags: [...tags, tagInput.trim()] });
    setTagInput('');
  };

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_XL }}>
      <textarea
        style={{ ...inputStyle, width: '100%', minHeight: 200, resize: 'vertical', fontFamily: 'IBM Plex Sans, sans-serif', lineHeight: 1.5 }}
        placeholder="Start writing…"
        value={text}
        onChange={e => setData({ ...data, text: e.target.value })}
      />
      {config.wordCount && <div style={{ fontSize: 12, color: COLORS.hint, marginTop: 6 }}>{words} word{words !== 1 ? 's' : ''}</div>}
      {config.tags && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input style={{ ...inputStyle, flex: 1 }} placeholder="Add a tag" value={tagInput}
              onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()} />
            <button style={goldBtn} onClick={addTag}><Plus size={16} /></button>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tags.map((t, i) => (
              <span key={i} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 12, background: COLORS.accentBg, color: COLORS.teal, border: `1px solid ${COLORS.border}` }}>#{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const EXPENSE_CATS = EXPENSE.CATEGORIES;
function ExpenseTool({ config, data, setData }) {
  const entries = data.entries || [];
  const limit = data.limit || '';
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('Food');

  const add = () => {
    const amt = parseFloat(amount);
    if (!validate.isNonEmptyString(desc)) {
      console.warn('Expense description is required');
      return;
    }
    if (!validate.isPositiveNumber(amt)) {
      console.warn('Expense amount must be a positive number');
      return;
    }
    setData({ ...data, entries: [...entries, { id: Date.now(), desc: validate.sanitizeInput(desc), amount: amt, category: cat }] });
    setDesc(''); setAmount('');
  };
  const remove = (id) => setData({ ...data, entries: entries.filter(e => e.id !== id) });
  const total = entries.reduce((s, e) => s + e.amount, 0);
  const remaining = limit ? parseFloat(limit) - total : null;

  const byCategory = EXPENSE_CATS.map(c => ({ cat: c, total: entries.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter(c => c.total > 0);

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <input style={{ ...inputStyle, flex: 2, minWidth: 100 }} placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />
        <input style={{ ...inputStyle, flex: 1, minWidth: 80 }} type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
        <select style={inputStyle} value={cat} onChange={e => setCat(e.target.value)}>
          {EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}
        </select>
        <button style={goldBtn} onClick={add}><Plus size={16} /></button>
      </div>
      {config.budgetLimit && (
        <div style={{ marginBottom: 14 }}>
          <Field label="Monthly limit">
            <input style={inputStyle} type="number" value={limit} onChange={e => setData({ ...data, limit: e.target.value })} />
          </Field>
          {limit && (
            <div style={{ marginTop: 8 }}>
              <div style={{ height: 8, borderRadius: 4, background: COLORS.surface, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (total / parseFloat(limit)) * 100)}%`, background: remaining < 0 ? COLORS.rust : COLORS.teal }} />
              </div>
              <div style={{ fontSize: 12, color: COLORS.hint, marginTop: 4 }}>
                {remaining < 0 ? `Over by $${Math.abs(remaining).toFixed(2)}` : `$${remaining.toFixed(2)} remaining`}
              </div>
            </div>
          )}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
        {entries.map(e => (
          <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 12px' }}>
            <span style={{ flex: 1 }}>{e.desc}</span>
            <span style={{ fontSize: 11, color: COLORS.hint }}>{e.category}</span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>${e.amount.toFixed(2)}</span>
            <button style={{ ...rustBtn, padding: 4 }} onClick={() => remove(e.id)}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      {config.categoryBreakdown && byCategory.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: COLORS.hint, marginBottom: 6 }}>By category</div>
          {byCategory.map(c => (
            <div key={c.cat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '3px 0' }}>
              <span>{c.cat}</span><span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>${c.total.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ fontSize: 22, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold }}>Total: ${total.toFixed(2)}</div>
    </div>
  );
}

function TipTool({ config }) {
  const [bill, setBill] = useState('');
  const [pct, setPct] = useState(TIP.DEFAULT_PERCENT);
  const [taxPct, setTaxPct] = useState('');
  const [people, setPeople] = useState(TIP_DEFAULTS.DEFAULT_PEOPLE);
  const b = parseFloat(bill) || 0;
  const tax = config.tax ? b * ((parseFloat(taxPct) || 0) / 100) : 0;
  const tip = b * (pct / 100);
  const total = b + tax + tip;
  const perPerson = config.split ? total / (people || 1) : total;

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_MD }}>
      <Field label="Bill amount">
        <input style={inputStyle} type="number" value={bill} onChange={e => setBill(validate.isNonNegNumber(e.target.value) ? e.target.value : bill)} />
      </Field>
      {config.tax && (
        <div style={{ marginTop: 12 }}>
          <Field label="Tax %"><input style={inputStyle} type="number" value={taxPct} onChange={e => setTaxPct(validate.isNonNegNumber(e.target.value) ? e.target.value : taxPct)} /></Field>
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
        {TIP.PERCENTAGES.map(p => (
          <button key={p} style={pct === p ? goldBtn : ghostBtn} onClick={() => setPct(p)}>{p}%</button>
        ))}
      </div>
      {config.split && (
        <div style={{ marginTop: 14 }}>
          <Field label="Number of people">
            <input style={inputStyle} type="number" min="1" value={people} onChange={e => {
              const num = parseInt(e.target.value);
              if (validate.isPositiveNumber(num)) setPeople(num);
            }} />
          </Field>
        </div>
      )}
      <div style={{ marginTop: 18, fontSize: 14, color: COLORS.hint, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div>Tip: ${tip.toFixed(2)}</div>
        {config.tax && <div>Tax: ${tax.toFixed(2)}</div>}
        <div style={{ fontSize: 26, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold, marginTop: 6 }}>
          {config.split ? `$${perPerson.toFixed(2)} / person` : `$${total.toFixed(2)} total`}
        </div>
      </div>
    </div>
  );
}

function HealthTool({ config }) {
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState('female');
  const [activity, setActivity] = useState(1.2);
  const bmi = weight / ((height / 100) ** 2);
  const category = bmi < HEALTH.BMI_UNDERWEIGHT ? 'Underweight' : bmi < HEALTH.BMI_NORMAL ? 'Normal' : bmi < HEALTH.BMI_OVERWEIGHT ? 'Overweight' : 'Obese';
  const bmr = gender === 'female'
    ? 10 * weight + 6.25 * height - 5 * age - HEALTH.FEMALE_BMR_CONSTANT
    : 10 * weight + 6.25 * height - 5 * age + HEALTH.MALE_BMR_CONSTANT;
  const tdee = bmr * activity;

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_MD }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Field label="Height (cm)"><input style={inputStyle} type="number" value={height} onChange={e => setHeight(validate.isPositiveNumber(e.target.value) ? parseFloat(e.target.value) : height)} /></Field>
        <Field label="Weight (kg)"><input style={inputStyle} type="number" value={weight} onChange={e => setWeight(validate.isPositiveNumber(e.target.value) ? parseFloat(e.target.value) : weight)} /></Field>
      </div>
      <div style={{ marginTop: 18, fontSize: 30, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold }}>{bmi.toFixed(1)}</div>
      <div style={{ fontSize: 14, color: COLORS.hint }}>{category}</div>
      {config.bmr && (
        <div style={{ marginTop: 18, borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <Field label="Age"><input style={inputStyle} type="number" value={age} onChange={e => setAge(validate.isNonNegNumber(e.target.value) ? parseFloat(e.target.value) : age)} /></Field>
            <Field label="Gender">
              <select style={inputStyle} value={gender} onChange={e => setGender(e.target.value)}>
                <option value="female">Female</option><option value="male">Male</option>
              </select>
            </Field>
          </div>
          <Field label="Activity level">
            <select style={inputStyle} value={activity} onChange={e => setActivity(parseFloat(e.target.value))}>
              <option value={1.2}>Sedentary</option>
              <option value={1.375}>Light exercise</option>
              <option value={1.55}>Moderate exercise</option>
              <option value={1.725}>Heavy exercise</option>
            </select>
          </Field>
          <div style={{ marginTop: 12, fontSize: 14, color: COLORS.hint }}>Estimated calories/day</div>
          <div style={{ fontSize: 22, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.teal }}>{Math.round(tdee)}</div>
        </div>
      )}
    </div>
  );
}

function BudgetTool({ config, data, setData }) {
  const income = data.income || '';
  const cats = data.categories || [];
  const [name, setName] = useState('');
  const [amt, setAmt] = useState('');
  const goal = data.goal || '';
  const contribution = data.contribution || '';

  const add = () => {
    if (!validate.isNonEmptyString(name)) {
      console.warn('Category name is required');
      return;
    }
    const amount = parseFloat(amt);
    if (!validate.isPositiveNumber(amount)) {
      console.warn('Category amount must be a positive number');
      return;
    }
    setData({ ...data, categories: [...cats, { id: Date.now(), name: validate.sanitizeInput(name), amount }] });
    setName(''); setAmt('');
  };
  const remove = (id) => setData({ ...data, categories: cats.filter(c => c.id !== id) });
  const spent = cats.reduce((s, c) => s + c.amount, 0);
  const remaining = (parseFloat(income) || 0) - spent;
  const monthsToGoal = contribution && goal ? Math.ceil(parseFloat(goal) / parseFloat(contribution)) : null;

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      <Field label="Monthly income">
        <input style={inputStyle} type="number" value={income} onChange={e => setData({ ...data, income: e.target.value })} />
      </Field>
      <div style={{ display: 'flex', gap: 8, margin: '14px 0' }}>
        <input style={{ ...inputStyle, flex: 2 }} placeholder="Category" value={name} onChange={e => setName(e.target.value)} />
        <input style={{ ...inputStyle, flex: 1 }} type="number" placeholder="Amount" value={amt} onChange={e => setAmt(e.target.value)} />
        <button style={goldBtn} onClick={add}><Plus size={16} /></button>
      </div>
      {cats.map(c => (
        <div key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 12px', marginBottom: 6 }}>
          <span style={{ flex: 1 }}>{c.name}</span>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>${c.amount.toFixed(2)}</span>
          <button style={{ ...rustBtn, padding: 4 }} onClick={() => remove(c.id)}><Trash2 size={14} /></button>
        </div>
      ))}
      <div style={{ marginTop: 14, fontSize: 22, fontFamily: 'IBM Plex Mono, monospace', color: remaining < 0 ? COLORS.rust : COLORS.gold }}>
        {remaining < 0 ? `-$${Math.abs(remaining).toFixed(2)}` : `$${remaining.toFixed(2)}`} remaining
      </div>
      {config.savingsGoal && (
        <div style={{ marginTop: 18, borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Field label="Savings goal"><input style={inputStyle} type="number" value={goal} onChange={e => setData({ ...data, goal: e.target.value })} /></Field>
            <Field label="Monthly contribution"><input style={inputStyle} type="number" value={contribution} onChange={e => setData({ ...data, contribution: e.target.value })} /></Field>
          </div>
          {monthsToGoal && <div style={{ marginTop: 10, fontSize: 14, color: COLORS.teal }}>{monthsToGoal} month{monthsToGoal !== 1 ? 's' : ''} to reach your goal</div>}
        </div>
      )}
    </div>
  );
}

function useNow(tick) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), tick); return () => clearInterval(id); }, [tick]);
  return now;
}

function diffParts(target, now) {
  let diff = Math.max(0, target - now);
  const d = Math.floor(diff / TIME.MS_PER_DAY); diff -= d * TIME.MS_PER_DAY;
  const h = Math.floor(diff / TIME.MS_PER_HOUR); diff -= h * TIME.MS_PER_HOUR;
  const m = Math.floor(diff / TIME.MS_PER_MINUTE); diff -= m * TIME.MS_PER_MINUTE;
  const s = Math.floor(diff / TIME.MS_PER_SECOND);
  return { d, h, m, s };
}

function CountdownTool({ config, data, setData }) {
  const now = useNow(1000);
  const events = data.events && data.events.length ? data.events : [{ id: 1, name: data.name || 'Event', date: data.date || '' }];
  const [name, setName] = useState('');
  const [date, setDate] = useState('');

  const updateSingle = (field, val) => setData({ ...data, [field]: val });
  const addEvent = () => {
    if (!name.trim() || !date) return;
    setData({ ...data, events: [...(data.events || []), { id: Date.now(), name, date }] });
    setName(''); setDate('');
  };
  const removeEvent = (id) => setData({ ...data, events: (data.events || []).filter(e => e.id !== id) });

  if (!config.multiple) {
    const target = data.date ? new Date(data.date).getTime() : now;
    const { d, h, m, s } = diffParts(target, now);
    return (
      <div style={{ maxWidth: UI.MAX_WIDTH_SM }}>
        <Field label="Event name"><input style={inputStyle} value={data.name || ''} onChange={e => updateSingle('name', e.target.value)} /></Field>
        <div style={{ marginTop: 12 }}>
          <Field label="Date"><input style={inputStyle} type="date" value={data.date || ''} onChange={e => updateSingle('date', e.target.value)} /></Field>
        </div>
        <div style={{ marginTop: 20, fontSize: 32, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold }}>{d}d {h}h {m}m {s}s</div>
      </div>
    );
  }
  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <input style={{ ...inputStyle, flex: 2 }} placeholder="Event name" value={name} onChange={e => setName(e.target.value)} />
        <input style={inputStyle} type="date" value={date} onChange={e => setDate(e.target.value)} />
        <button style={goldBtn} onClick={addEvent}><Plus size={16} /></button>
      </div>
      {events.map(ev => {
        const { d, h, m, s } = diffParts(ev.date ? new Date(ev.date).getTime() : now, now);
        return (
          <div key={ev.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '10px 14px', marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{ev.name}</span>
              <button style={{ ...rustBtn, padding: 4 }} onClick={() => removeEvent(ev.id)}><Trash2 size={14} /></button>
            </div>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold, fontSize: 18, marginTop: 4 }}>{d}d {h}h {m}m {s}s</div>
          </div>
        );
      })}
    </div>
  );
}

function WordCountTool({ config }) {
  const [text, setText] = useState('');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
  const readingMin = Math.max(1, Math.round(words / READING.WORDS_PER_MINUTE));

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_XL }}>
      <textarea style={{ ...inputStyle, width: '100%', minHeight: 180, resize: 'vertical' }} placeholder="Paste or type text…" value={text} onChange={e => setText(e.target.value)} />
      <div style={{ display: 'flex', gap: 20, marginTop: 12, fontSize: 14, color: COLORS.hint }}>
        <span><b style={{ color: COLORS.text }}>{words}</b> words</span>
        <span><b style={{ color: COLORS.text }}>{chars}</b> characters</span>
        <span><b style={{ color: COLORS.text }}>{sentences}</b> sentences</span>
        {config.readingTime && <span><b style={{ color: COLORS.text }}>{readingMin}</b> min read</span>}
      </div>
    </div>
  );
}

function PasswordTool({ config, data, setData }) {
  const [length, setLength] = useState(PASSWORD.DEFAULT_LENGTH);
  const [upper, setUpper] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [current, setCurrent] = useState('');
  const [copied, setCopied] = useState(false);
  const history = data.history || [];

  const generate = () => {
    let chars = 'abcdefghijklmnopqrstuvwxyz';
    if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (numbers) chars += '0123456789';
    if (symbols) chars += PASSWORD.SYMBOLS;
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    const pw = Array.from(arr, n => chars[n % chars.length]).join('');
    setCurrent(pw);
    if (config.history) setData({ ...data, history: [pw, ...history].slice(0, PASSWORD.HISTORY_SIZE) });
  };
  const copy = (pw) => { navigator.clipboard.writeText(pw); setCopied(true); setTimeout(() => setCopied(false), ANIMATION.COPY_FEEDBACK_DUR); };

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_LG }}>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '14px', fontFamily: 'IBM Plex Mono, monospace', fontSize: 16, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', wordBreak: 'break-all' }}>
        <span>{current || 'Press generate'}</span>
        {current && <button style={{ ...ghostBtn, padding: 4 }} onClick={() => copy(current)}>{copied ? <Check size={14} /> : <Copy size={14} />}</button>}
      </div>
      <Field label={`Length: ${length}`}>
        <input type="range" min={PASSWORD.MIN_LENGTH} max={PASSWORD.MAX_LENGTH} value={length} onChange={e => setLength(parseInt(e.target.value))} />
      </Field>
      <div style={{ display: 'flex', gap: 14, margin: '12px 0', fontSize: 13, color: COLORS.hint }}>
        <label><input type="checkbox" checked={upper} onChange={e => setUpper(e.target.checked)} /> Uppercase</label>
        <label><input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} /> Numbers</label>
        <label><input type="checkbox" checked={symbols} onChange={e => setSymbols(e.target.checked)} /> Symbols</label>
      </div>
      <button style={goldBtn} onClick={generate}><Sparkles size={16} /> Generate</button>
      {config.history && history.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: COLORS.hint, marginBottom: 6 }}>Recent</div>
          {history.map((pw, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontFamily: 'IBM Plex Mono, monospace', padding: '4px 0', color: '#7A8390' }}>
              <span>{pw}</span>
              <button style={{ ...ghostBtn, padding: 2, border: 'none' }} onClick={() => copy(pw)}><Copy size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ToolRenderer({ type, config, data, setData }) {
  const props = { config, data, setData };
  switch (type) {
    case 'calculator': return <CalculatorTool {...props} />;
    case 'converter': return <ConverterTool {...props} />;
    case 'timer': return <TimerTool {...props} />;
    case 'checklist': return <ChecklistTool {...props} />;
    case 'notes': return <NotesTool {...props} />;
    case 'expense': return <ExpenseTool {...props} />;
    case 'tip': return <TipTool {...props} />;
    case 'health': return <HealthTool {...props} />;
    case 'budget': return <BudgetTool {...props} />;
    case 'countdown': return <CountdownTool {...props} />;
    case 'wordcount': return <WordCountTool {...props} />;
    case 'password': return <PasswordTool {...props} />;
    default: return null;
  }
}

/* ---------------------------------------------------------------
   MATERIALIZE ANIMATION
   Folds the just-typed message into a spinning ball, holds the spin
   at full speed for exactly as long as the real work takes (an API
   classification, or a near-instant local lookup for history), then
   unfolds into the tool. The hold phase has no fixed length — it
   ends the instant isDone() returns true.
----------------------------------------------------------------*/
function lerp(a, b, t) { return a + (b - a) * t; }
function easeInCubic(t) { return t * t * t; }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

function playMaterialize(ballEl, isDone, onHoldLong) {
  return new Promise(resolve => {
    const start = performance.now();
    const spinUpDur = ANIMATION.SPIN_UP_DUR;
    const unfoldDur = ANIMATION.UNFOLD_DUR;
    const maxSpeed = ANIMATION.MAX_SPIN_SPEED;
    let angle = 0;
    let last = start;
    let phase = 'spinup';
    let unfoldStart = null;
    let heldFlagged = false;

    function frame(now) {
      const dt = now - last; last = now;
      let speed, scale, radius, opacity = 1;

      if (phase === 'spinup') {
        const t = Math.min(1, (now - start) / spinUpDur);
        speed = lerp(0, maxSpeed, easeInCubic(t));
        scale = lerp(1, 0.22, t);
        radius = lerp(16, 999, t);
        if (t >= 1) phase = 'hold';
      } else if (phase === 'hold') {
        speed = maxSpeed;
        scale = 0.22;
        radius = 999;
        if (!heldFlagged && now - start > ANIMATION.HOLD_LONG_THRESHOLD) { heldFlagged = true; onHoldLong && onHoldLong(); }
        if (isDone()) { phase = 'unfold'; unfoldStart = now; }
      } else {
        const t = Math.min(1, (now - unfoldStart) / unfoldDur);
        const e = easeOutCubic(t);
        speed = lerp(maxSpeed, 0, e);
        scale = lerp(0.22, 1, e);
        radius = lerp(999, 16, t);
        opacity = lerp(1, 0, Math.max(0, (t - 0.6) / 0.4));
        if (t >= 1) { resolve(); return; }
      }

      angle += speed * (dt / 1000);
      if (ballEl) {
        ballEl.style.transform = `rotate(${angle}deg) scale(${scale})`;
        ballEl.style.borderRadius = `${radius}px`;
        ballEl.style.opacity = String(opacity);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

/* ---------------------------------------------------------------
   STORAGE UTILITIES
   Uses localStorage for persistence; gracefully handles missing storage.
----------------------------------------------------------------*/
const HISTORY_KEY = 'iama-history-index';
const storageEnabled = typeof localStorage !== 'undefined';

function getStorage(key, defaultValue) {
  if (!storageEnabled) return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.warn(`Storage read failed for ${key}:`, e.message);
    return defaultValue;
  }
}

function setStorage(key, value) {
  if (!storageEnabled) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`Storage write failed for ${key}:`, e.message);
    return false;
  }
}

function loadHistory() {
  return getStorage(HISTORY_KEY, []);
}

function touchHistory(type, name) {
  const list = loadHistory();
  const updated = [{ type, name, lastUsed: new Date().toISOString() }, ...list.filter(h => h.type !== type)].slice(0, UI.HISTORY_MAX);
  setStorage(HISTORY_KEY, updated);
  return updated;
}

/* ---------------------------------------------------------------
   MAIN APP
----------------------------------------------------------------*/
function stateKey(type) { return `tool-state:${type}`; }

/* ---------------------------------------------------------------
   VALIDATION & UTILITY FUNCTIONS
----------------------------------------------------------------*/
const validate = {
  isPositiveNumber: (val) => !isNaN(val) && parseFloat(val) > 0,
  isNonNegNumber: (val) => !isNaN(val) && parseFloat(val) >= 0,
  isValidDate: (val) => val && new Date(val) instanceof Date && new Date(val).getTime() > 0,
  isNonEmptyString: (val) => typeof val === 'string' && val.trim().length > 0,
  sanitizeInput: (val, maxLength = 1000) => String(val).slice(0, maxLength).trim(),
};

export default function IAmA() {
  const [phase, setPhase] = useState('prompt'); // 'prompt' | 'transforming' | 'active'
  const [promptText, setPromptText] = useState('');
  const [sentText, setSentText] = useState('');
  const [transformJob, setTransformJob] = useState(null);
  const [stillBecoming, setStillBecoming] = useState(false);
  const [current, setCurrent] = useState(null); // { type, name, config, data }
  const [addonText, setAddonText] = useState('');
  const [addonMessage, setAddonMessage] = useState('');
  const [addonThinking, setAddonThinking] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyList, setHistoryList] = useState([]);
  const ballRef = useRef(null);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap';
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  useEffect(() => {
    setHistoryList(loadHistory());
  }, []);

  const persistState = (type, config, data) => {
    setStorage(stateKey(type), { config, data });
  };

  const finalizeBecome = (result, fromHistory) => {
    const stored = getStorage(stateKey(result.type), { config: {}, data: {} });
    const existingConfig = stored.config || {};
    const existingData = stored.data || {};
    const mergedConfig = fromHistory ? existingConfig : { ...existingConfig, ...Object.fromEntries((result.addons || []).map(a => [a, true])) };
    const next = { type: result.type, name: result.name, config: mergedConfig, data: existingData };
    setCurrent(next);
    persistState(result.type, mergedConfig, existingData);
    const updated = touchHistory(result.type, result.name);
    setHistoryList(updated);
    setPromptText('');
    setAddonMessage('');
    setTransformJob(null);
    setPhase('active');
  };

  // Runs once the transforming view has actually mounted, so ballRef is ready.
  useEffect(() => {
    if (phase !== 'transforming' || !transformJob) return;
    let cancelled = false;
    setStillBecoming(false);
    (async () => {
      const el = ballRef.current;
      if (transformJob.mode === 'classify') {
        let done = false, result = null;
        const work = classifyIdentity(transformJob.text)
          .then(r => { result = r; done = true; })
          .catch(e => { console.error('Classification error:', e); done = true; result = { type: 'notes', name: 'Notes', addons: [] }; });
        const anim = playMaterialize(el, () => done, () => setStillBecoming(true));
        await Promise.all([anim, work]);
        if (cancelled) return;
        finalizeBecome(result, false);
      } else {
        let done = false;
        setTimeout(() => { done = true; }, 150);
        const anim = playMaterialize(el, () => done);
        await anim;
        if (cancelled) return;
        finalizeBecome({ type: transformJob.entry.type, name: transformJob.entry.name }, true);
      }
    })();
    return () => { cancelled = true; };
  }, [phase, transformJob]);

  const startBecome = useCallback(() => {
    if (!promptText.trim() || phase === 'transforming') return;
    setSentText(promptText.trim());
    setTransformJob({ mode: 'classify', text: promptText.trim() });
    setPhase('transforming');
  }, [promptText, phase]);

  const becomeFromHistory = useCallback((entry) => {
    if (phase === 'transforming') return;
    setHistoryOpen(false);
    setSentText(entry.name);
    setTransformJob({ mode: 'history', entry });
    setPhase('transforming');
  }, [phase]);

  const addFeature = useCallback(async () => {
    if (!addonText.trim() || !current) return;
    setAddonThinking(true);
    try {
      const existing = Object.keys(current.config).filter(k => current.config[k]);
      const result = await classifyAddon(current.type, existing, addonText);
      const mergedConfig = { ...current.config, ...Object.fromEntries(result.addons.map(a => [a, true])) };
      setCurrent(c => ({ ...c, config: mergedConfig }));
      persistState(current.type, mergedConfig, current.data);
      setAddonMessage(result.message);
      setAddonText('');
    } catch (e) {
      console.error('Add feature error:', e);
      setAddonMessage('Could not add that feature — try another.');
    } finally {
      setAddonThinking(false);
    }
  }, [addonText, current]);

  const updateData = useCallback((d) => {
    setCurrent(c => {
      if (c) persistState(c.type, c.config, d);
      return c ? { ...c, data: d } : c;
    });
  }, []);

  const goHome = useCallback(() => {
    setPhase('prompt');
    setCurrent(null);
    setPromptText('');
    setTransformJob(null);
    setStillBecoming(false);
    setAddonMessage('');
  }, []);

  const meta = current ? TOOL_META[current.type] : null;
  const ActiveIcon = meta ? meta.icon : Sparkles;
  const remainingAddons = current ? meta.addons.filter(a => !current.config[a.key]) : [];

  return (
    <div style={STYLES.container}>
      <div style={STYLES.appWrapper}>

        <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, letterSpacing: 1.5, color: COLORS.muted }}>I AM A</span>
          <button
            aria-label="What I was"
            onClick={() => setHistoryOpen(o => !o)}
            disabled={phase === 'transforming'}
            style={{ ...ghostBtn, padding: 8, opacity: phase === 'transforming' ? 0.4 : 1 }}
          >
            <History size={18} />
          </button>

          {historyOpen && (
            <div style={{ position: 'absolute', top: '120%', right: 0, width: 240, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 10, zIndex: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px 8px' }}>
                <span style={{ fontSize: 12, color: COLORS.hint, letterSpacing: 0.5 }}>WHAT I WAS</span>
                <button style={{ background: 'none', border: 'none', color: COLORS.muted, cursor: 'pointer' }} onClick={() => setHistoryOpen(false)}><X size={14} /></button>
              </div>
              {historyList.length === 0 && <p style={{ fontSize: 13, color: COLORS.muted, padding: '4px 6px' }}>Nothing yet.</p>}
              {historyList.map(h => {
                const HIcon = TOOL_META[h.type].icon;
                return (
                  <button key={h.type} onClick={() => becomeFromHistory(h)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', background: 'none', border: 'none', color: COLORS.text, padding: '8px 6px', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.dark}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <HIcon size={16} color={COLORS.gold} />
                    <span style={{ flex: 1 }}>{h.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {phase === 'prompt' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: '18px 18px 18px 4px', padding: '14px 20px', fontFamily: 'IBM Plex Mono, monospace', fontSize: 20 }}>
                <span style={{ color: COLORS.hint }}>I am a</span> <span style={{ color: COLORS.gold }}>?</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, paddingTop: 12 }}>
              <input
                autoFocus
                style={{ ...inputStyle, flex: 1, borderRadius: 20, padding: '12px 18px' }}
                placeholder="calculator, checklist, timer…"
                value={promptText}
                onChange={e => setPromptText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && startBecome()}
              />
              <button onClick={startBecome} aria-label="Become"
                style={{ ...goldBtn, borderRadius: '50%', width: 44, height: 44, padding: 0, justifyContent: 'center' }}>
                <Send size={18} />
              </button>
            </div>
          </div>
        )}

        {phase === 'transforming' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <div ref={ballRef} style={{ width: 110, height: 110, background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.teal})`, borderRadius: 16, transform: 'rotate(0deg) scale(1)' }} />
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 14, color: COLORS.muted }}>becoming "{sentText}"</div>
            {stillBecoming && <div style={{ fontSize: 12, color: COLORS.teal }}>still becoming…</div>}
          </div>
        )}

        {phase === 'active' && current && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <button style={{ ...ghostBtn, marginBottom: 20, alignSelf: 'flex-start' }} onClick={goHome}><ArrowLeft size={16} /> Something else</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, fontFamily: 'IBM Plex Mono, monospace', fontSize: 22 }}>
              <ActiveIcon size={22} color={COLORS.gold} />
              <span style={{ color: COLORS.hint }}>I am a</span>
              <span>{current.name}.</span>
            </div>

            <div style={{ background: COLORS.dark, border: `1px solid ${COLORS.dark}`, borderRadius: 14, padding: 24, marginBottom: 24 }}>
              <ToolRenderer type={current.type} config={current.config} data={current.data} setData={updateData} />
            </div>

            {remainingAddons.length > 0 && (
              <div>
                <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 16, marginBottom: 8 }}>
                  <span style={{ color: COLORS.hint }}>I am a {current.name} with</span> —?
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input style={{ ...inputStyle, flex: 1 }} placeholder={`e.g. ${remainingAddons[0].label}`}
                    value={addonText} onChange={e => setAddonText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addFeature()} />
                  <button style={goldBtn} onClick={addFeature} disabled={addonThinking}>{addonThinking ? '…' : 'Add'}</button>
                </div>
                {addonMessage && <div style={{ fontSize: 13, color: COLORS.teal, marginTop: 8 }}>{addonMessage}</div>}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
