import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { createProfile, transact, type AccountSnapshot } from '../src/lib/domain/account'
import { createQuest, joinQuest } from '../src/lib/domain/quest'

test('миграции и права доступа, атомарное обновление кошелька и комнаты', async () => {
  const db = new PGlite()
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create schema realtime;
      create table realtime.messages(payload jsonb, event text, topic text, private boolean);
      create function realtime.send(jsonb,text,text,boolean) returns void language sql
        as $$ insert into realtime.messages values($1,$2,$3,$4) $$;
      grant usage on schema realtime to service_role;
      grant insert on realtime.messages to service_role;
    `)
    for (const migration of ['001_init', '002_quest'])
      await db.exec(await readFile(new URL('../supabase/migrations/' + migration + '.sql', import.meta.url), 'utf8'))
    await db.exec('set role service_role')
    const user = createProfile('employee', {})
    const guest = createProfile('custom', {})
    await db.query('select public.account_create($1,$2)', [user, 'a'.repeat(64)])
    await db.query('select public.account_create($1,$2)', [guest, 'b'.repeat(64)])
    const read = async () => (await db.query<{ state: AccountSnapshot }>(
      'select account_read($1,null,null,null) as state', [user.id])).rows[0].state
    const write = async (change: ReturnType<typeof transact>) => (await db.query<{ updated: boolean }>(
      'select account_write($1,$2,$3,$4,null,null) as updated', [change.profile, change.card, change.goal, change.transaction])).rows[0].updated
    const consent = transact(await read(), 'consent', { granted: true })
    assert.equal(await write(consent), true)
    assert.equal(await write(consent), false)
    const create = transact(await read(), 'goals', { kind: 'group', title: 'Поездка', targetAmount: 12000 })
    assert.equal(await write(create), true)
    const contribute = transact(await read(), 'goals/contribute', { goalId: create.goal?.id, amount: 3000 })
    assert.equal(await write(contribute), true)
    assert.equal((await read()).profile.balance, 2000)
    assert.equal((await read()).goals[0].current_amount, 3000)
    assert.equal((await read()).transactions.length, 1)
    assert.equal(Object.hasOwn((await read()).profile, 'session_token'), false)
    const room = createQuest({ id: user.id, nickname: user.nickname, employed: true }, { size: 2 }, '0042', crypto.randomUUID())
    const questWrite = async (revision: number) => (await db.query<{ updated: boolean }>(
      'select quest_write($1,$2) as updated', [room, revision])).rows[0].updated
    assert.equal(await questWrite(0), true)
    joinQuest(room, { id: guest.id, nickname: guest.nickname, employed: false })
    assert.equal(await questWrite(1), true)
    assert.equal(await questWrite(1), false)
    await db.exec('reset role')
    assert.deepEqual((await db.query('select payload,private from realtime.messages order by payload->>\'revision\'')).rows,
      [{ payload: { revision: 1 }, private: true }, { payload: { revision: 2 }, private: true }])
    for (const role of ['anon', 'authenticated']) {
      await db.exec('set role ' + role)
      for (const statement of ['select * from public.profiles', 'select * from public.goals', 'select * from public.quest_participants',
        "select public.quest_read('0042')", "select public.account_actor('x')"]) await assert.rejects(db.exec(statement), /permission denied/)
      await db.exec('reset role')
    }
  } finally { await db.close() }
})
