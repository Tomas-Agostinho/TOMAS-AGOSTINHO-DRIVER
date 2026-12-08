// Serialize migration, login and logout so an older session cannot be restored after logout.
function createSessionStore(secure, legacy, key, tokenKey, metadataKey) {
  const legacyKeys = [tokenKey, metadataKey].filter(Boolean);
  let pending = Promise.resolve();

  function run(operation) {
    const result = pending.then(operation);
    pending = result.catch(() => {});
    return result;
  }

  return {
    read: (maxAgeMs = Infinity) => run(async () => {
      const saved = await secure.getItemAsync(key);
      let session;
      if (saved !== null) {
        session = JSON.parse(saved);
      } else {
        const token = (await legacy.getItem(tokenKey))?.trim();
        if (!token) return null;

        const startedAt = metadataKey ? Number(await legacy.getItem(metadataKey)) || 0 : undefined;
        session = { token, startedAt };
      }

      if (session.startedAt && Date.now() - session.startedAt > maxAgeMs) {
        await legacy.multiRemove(legacyKeys);
        await secure.deleteItemAsync(key);
        return { token: '', expired: true };
      }
      if (saved === null) await secure.setItemAsync(key, JSON.stringify(session));
      await legacy.multiRemove(legacyKeys);
      return session;
    }),

    save: (token, startedAt) => run(async () => {
      await legacy.multiRemove(legacyKeys);
      await secure.setItemAsync(key, JSON.stringify({ token, startedAt }));
    }),

    clear: () => run(async () => {
      await legacy.multiRemove(legacyKeys);
      await secure.deleteItemAsync(key);
    }),
  };
}

module.exports = { createSessionStore };
