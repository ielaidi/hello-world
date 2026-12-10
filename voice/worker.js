// BinBuddy Hotline: call a phone number, say what you're holding, hear which bin.
// Twilio ConversationRelay does speech <-> text; this Cloudflare Worker does the thinking.
import { classify } from './sort.mjs';

const SYSTEM = `You are BinBuddy, a cheerful phone helper that tells callers which bin their trash goes in.
Answer in one or two short spoken sentences, no lists, no emoji. Use the rule result you are given as the truth;
add one practical prep tip. If the caller asks something else, gently steer back to sorting waste.`;

export async function reply(text, history, ai) {
  const r = classify(text);
  const fact = r && r.bin !== 'unsure' ? `Rule result: "${r.item}" goes to ${r.label}. Tip: ${r.tip}` : 'Rule result: unknown item.';
  const fallback = r && r.bin !== 'unsure' ? `That goes in ${r.label}. ${r.tip}` : "I'm not sure about that one. When in doubt, keep it out of recycling and check your council's list.";
  try {
    const out = await ai.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [{ role: 'system', content: SYSTEM }, ...history.slice(-6), { role: 'user', content: `${text}\n(${fact})` }],
      max_tokens: 90,
    });
    return (out.response || '').trim() || fallback;
  } catch { return fallback; } // AI down: the rules still answer the caller
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/voice') {
      const ws = `wss://${url.host}/ws`;
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response><Connect><ConversationRelay url="${ws}" welcomeGreeting="Hi, this is BinBuddy. Tell me what you're about to throw away, and I'll tell you which bin." /></Connect></Response>`,
        { headers: { 'content-type': 'text/xml' } });
    }
    if (url.pathname === '/ws' && req.headers.get('upgrade') === 'websocket') {
      const [client, server] = Object.values(new WebSocketPair());
      server.accept();
      const history = []; let turn = 0;
      server.addEventListener('message', async ev => {
        const m = JSON.parse(ev.data);
        if (m.type === 'interrupt') { turn++; return; } // caller talked over us: drop the stale answer
        if (m.type !== 'prompt' || !m.last) return;
        const mine = ++turn;
        const answer = await reply(m.voicePrompt, history, env.AI);
        if (mine !== turn) return;
        history.push({ role: 'user', content: m.voicePrompt }, { role: 'assistant', content: answer });
        server.send(JSON.stringify({ type: 'text', token: answer, last: true }));
      });
      return new Response(null, { status: 101, webSocket: client });
    }
    return new Response('BinBuddy Hotline. Point a Twilio number\'s voice webhook at /voice.');
  },
};
