/* ---------------------------------------------------------------
   CENTRALIZED STYLES
----------------------------------------------------------------*/
import { COLORS, UI } from '../constants/index.js';

export const STYLES = {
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

export const inputStyle = STYLES.input;
export const btnBase = STYLES.btnBase;
export const goldBtn = { ...btnBase, ...STYLES.btnGold };
export const ghostBtn = { ...btnBase, ...STYLES.btnGhost };
export const tealBtn = { ...btnBase, ...STYLES.btnTeal };
export const rustBtn = { ...btnBase, ...STYLES.btnRust };
