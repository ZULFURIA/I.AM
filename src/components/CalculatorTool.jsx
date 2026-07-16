import React, { useState } from 'react';
import { UI, COLORS } from '../constants/index.js';
import { inputStyle, ghostBtn, rustBtn, goldBtn } from '../utils/styles.js';

export function CalculatorTool({ config }) {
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
