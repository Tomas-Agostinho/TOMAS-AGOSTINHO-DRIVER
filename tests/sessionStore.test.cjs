const assert = require('node:assert/strict');
const test = require('node:test');
const {createSessionStore} = require('../sessionStore');

function fixture(entries = {}) {
  const legacy = new Map(Object.entries(entries));
  const secure = new Map();
  const storage = createSessionStore({
    getItemAsync: async key => secure.get(key) ?? null,
    setItemAsync: async (key, value) => secure.set(key, value),
    deleteItemAsync: async key => secure.delete(key),
  }, {
    getItem: async key => legacy.get(key),
    multiRemove: async keys => keys.forEach(key => legacy.delete(key)),
  }, 'secure_session', 'old-token', 'old-time');
  return {storage, legacy, secure};
}

test('migrates the existing token and its timestamp and removes plaintext', async () => {
  const startedAt = Date.now();
  const {storage, legacy, secure} = fixture({'old-token': 'previous', 'old-time': String(startedAt)});
  assert.deepEqual(await storage.read(), {token: 'previous', startedAt});
  assert.equal(legacy.size, 0);
  assert.deepEqual(JSON.parse(secure.get('secure_session')), {token: 'previous', startedAt});
});

test('expires old sessions and serializes logout with migration', async () => {
  const {storage, legacy, secure} = fixture({'old-token': 'old', 'old-time': '1'});
  assert.deepEqual(await storage.read(1000), {token: '', expired: true});
  assert.equal(legacy.size + secure.size, 0);

  legacy.set('old-token', 'another');
  await Promise.all([storage.read(), storage.clear()]);
  assert.equal(await storage.read(), null);
  await storage.save('new');
  assert.equal((await storage.read()).token, 'new');
  assert.equal(legacy.size, 0);
});
