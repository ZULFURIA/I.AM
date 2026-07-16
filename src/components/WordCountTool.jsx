import React, { useState } from 'react';
import { UI, READING, COLORS } from '../constants/index.js';
import { inputStyle } from '../utils/styles.js';

export function WordCountTool({ config }) {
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
