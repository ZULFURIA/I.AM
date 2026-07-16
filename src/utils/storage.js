/* ---------------------------------------------------------------
   STORAGE UTILITIES - Safe localStorage wrapper
----------------------------------------------------------------*/
import { UI } from './constants/index.js';

const HISTORY_KEY = 'iama-history-index';
const storageEnabled = typeof localStorage !== 'undefined';

export function getStorage(key, defaultValue) {
  if (!storageEnabled) return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.warn(`Storage read failed for ${key}:`, e.message);
    return defaultValue;
  }
}

export function setStorage(key, value) {
  if (!storageEnabled) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`Storage write failed for ${key}:`, e.message);
    return false;
  }
}

export function loadHistory() {
  return getStorage(HISTORY_KEY, []);
}

export function touchHistory(type, name) {
  const list = loadHistory();
  const updated = [{ type, name, lastUsed: new Date().toISOString() }, ...list.filter(h => h.type !== type)].slice(0, UI.HISTORY_MAX);
  setStorage(HISTORY_KEY, updated);
  return updated;
}

export function stateKey(type) {
  return `tool-state:${type}`;
}
