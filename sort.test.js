const assert = require('assert'), { classify, audit } = require('./sort.js');
assert.equal(classify('Banana peel').bin, 'compost');
assert.equal(classify('greasy pizza box').bin, 'landfill');   // longer keyword wins
assert.equal(classify('pizza box').bin, 'recycle');
assert.equal(classify('AA batteries').bin, 'hazard');
assert.equal(classify('coffee cup').bin, 'landfill');
assert.equal(classify('coffee grounds').bin, 'compost');
assert.equal(classify('plastic water bottle').bin, 'recycle');
assert.equal(classify('mystery thing').bin, 'unsure');
assert.equal(classify('  '), null);
const a = audit('banana peel, chip bag\nglass jar; old jeans');
assert.equal(a.rows.length, 4); assert.equal(a.score, 75);
console.log('ok');
