import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';
import { UI, TIME } from '../constants/index.js';
import { Field } from './Field.jsx';
import { inputStyle, goldBtn, ghostBtn, tealBtn } from '../utils/styles.js';

export function TimerTool({ config }) {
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
