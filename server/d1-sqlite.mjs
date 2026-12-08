// Minimal D1 stand-in on node:sqlite for local checks (worker.test.mjs, dev.mjs). Not used in production.
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';

export function sqliteEnv(file = ':memory:') {
  const sqlite = new DatabaseSync(file);
  sqlite.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const statement = (sql, args = []) => ({
    bind: (...next) => statement(sql, next),
    all: async () => ({results: sqlite.prepare(sql).all(...args)}),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    run: async () => ({meta: {changes: Number(sqlite.prepare(sql).run(...args).changes)}}),
  });
  return {sqlite, env: {DB: {prepare: sql => statement(sql), batch: async list => Promise.all(list.map(s => s.run()))}}};
}
