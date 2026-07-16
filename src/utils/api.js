/* ---------------------------------------------------------------
   AI CLASSIFICATION - Claude API with graceful keyword fallback
   If API call fails, app still works offline with keyword matching
----------------------------------------------------------------*/
import { TOOL_META } from '../constants/index.js';

export async function callClaude(system, user) {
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

export function keywordFallbackType(text) {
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

export async function classifyIdentity(text) {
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

export async function classifyAddon(type, existingAddons, text) {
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
