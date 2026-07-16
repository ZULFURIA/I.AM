import React, { useState, useEffect } from 'react';
import { UI, UNITS, COLORS } from '../constants/index.js';
import { Field } from './Field.jsx';
import { inputStyle, goldBtn, ghostBtn } from '../utils/styles.js';

const LENGTH = UNITS.LENGTH;
const WEIGHT = UNITS.WEIGHT;
const VOLUME = UNITS.VOLUME;
function toC(val, unit) { return unit === 'C' ? val : unit === 'F' ? (val - 32) * 5/9 : val - 273.15; }
function fromC(val, unit) { return unit === 'C' ? val : unit === 'F' ? val * 9/5 + 32 : val + 273.15; }

export function ConverterTool({ config }) {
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
