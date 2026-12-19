import { getDb, saveDb, nextId, mockDelay, throwApiError, resetDb } from './db';

function sanitizeUser(u) {
  const safe = { ...u };
  delete safe.password_hash;
  return safe;
}

export const settingsMock = {
  async get() {
    await mockDelay(100);
    const db = getDb();
    return db.settings;
  },

  async update(payload) {
    await mockDelay();
    const db = getDb();
    db.settings = { ...db.settings, ...payload };
    saveDb(db);
    return db.settings;
  },

  async listUsers() {
    await mockDelay(120);
    const db = getDb();
    const items = db.users.map(sanitizeUser);
    return { items, total: items.length };
  },

  async createUser(payload) {
    await mockDelay();
    const db = getDb();
    const emailLower = String(payload.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
      throwApiError(400, 'Email already registered');
    }
    const user = {
      id: nextId(db.users),
      full_name: payload.full_name.trim(),
      email: emailLower,
      phone: payload.phone.trim(),
      password_hash: payload.password,
      role: payload.role || 'admin',
      is_active: true,
      created_at: new Date().toISOString(),
    };
    db.users.push(user);
    saveDb(db);
    return sanitizeUser(user);
  },

  async resetDemo() {
    await mockDelay(200);
    resetDb();
    return { ok: true };
  },
};
