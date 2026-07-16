import React, { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';
import { UI, PASSWORD, COLORS, ANIMATION } from '../constants/index.js';
import { Field } from './Field.jsx';
import { ghostBtn, goldBtn } from '../utils/styles.js';

export function PasswordTool({ config, data, setData }) {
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
