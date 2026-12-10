import assert from 'assert';
import { reply } from './worker.js';
const ok = { run: async () => ({ response: 'Batteries go to hazardous drop-off.' }) };
const down = { run: async () => { throw new Error('x'); } };
assert.equal(await reply('some AA batteries', [], ok), 'Batteries go to hazardous drop-off.');
assert.match(await reply('a banana peel', [], down), /Compost/);
assert.match(await reply('a spaceship', [], down), /not sure/);
console.log('ok');
