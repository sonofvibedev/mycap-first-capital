import { accountView, AccountError, createProfile, transact, uuid, type AccountChange, type AccountSnapshot } from '../domain/account'
import { configured, db } from './server'

type Profile = AccountSnapshot['profile']
type Goal = AccountSnapshot['goals'][number]
const profiles = new Map<string, { profile: Profile }>()
const tokens = new Map<string, string>()
const cards = new Map<string, NonNullable<AccountSnapshot['card']>>()
const goals = new Map<string, Goal>()
const transactions = new Map<string, AccountSnapshot['transactions']>()
const operations = new Map<string, string>()

const rpc = <T>(name: string, args: object) => db<T>('rpc/' + name, { method: 'POST', body: JSON.stringify(args) })

export async function registerAccount(preset: unknown, input: Record<string, unknown>, hash: string) {
  const profile = createProfile(preset, input)
  if (configured()) await rpc('account_create', { p_profile: profile, p_hash: hash })
  else {
    profiles.set(profile.id, { profile })
    tokens.set(hash, profile.id)
  }
  return getAccount(profile.id)
}

export async function lookupActor(hash: string) {
  const profile = configured()
    ? await rpc<Pick<Profile, 'id' | 'nickname' | 'employment_status'> | null>('account_actor', { p_hash: hash })
    : profiles.get(tokens.get(hash) ?? '')?.profile
  return profile && { id: profile.id, nickname: profile.nickname, employed: profile.employment_status === 'employed' }
}

async function snapshot(id: string, goal: string | null = null, key: string | null = null, referral: string | null = null): Promise<AccountSnapshot> {
  if (configured()) return rpc('account_read', { p_id: id, p_goal: goal, p_key: key, p_referral: referral })
  const profile = profiles.get(id)?.profile
  if (!profile) throw new AccountError('Откройте демо-профиль.', 401)
  const ref = referral && [...cards.values()].find(c => c.referral_code === referral)
  const referrer = ref ? profiles.get(ref.profile_id)?.profile : null
  const referred = [...profiles.values()].map(p => p.profile)
  const activated = referred.filter(p => p.referred_by === id && p.referral_activated)
  return {
    profile, card: cards.get(id) ?? null, goals: [...goals.values()].filter(g => Object.hasOwn(g.members, id)),
    transactions: transactions.get(id) ?? [], extraGoal: goals.get(goal ?? '') ?? null,
    prior: operations.get(id + key) ?? null, referrer: referrer ? { id: referrer.id, employer_id: referrer.employer_id } : null,
    referrals: {
      count: activated.length,
      points: activated.reduce((sum, p) => sum + p.earned_for_referrer, 0),
      employerBonus: profile.employer_id ? referred.filter(p => p.referred_employer === profile.employer_id)
        .reduce((sum, p) => sum + p.earned_for_employer, 0) : 0,
    },
  }
}

export async function getAccount(id: string) { return accountView(await snapshot(id)) }

async function commit(change: AccountChange, key: string | null, fingerprint: string) {
  const { profile, card, goal, transaction } = change
  if (configured()) return rpc<boolean>('account_write', {
    p_profile: profile, p_card: card, p_goal: goal, p_tx: transaction, p_key: key, p_fingerprint: fingerprint,
  })
  const row = profiles.get(profile.id)
  if (!row || row.profile.revision !== profile.revision ||
      (goal && (goals.get(goal.id)?.revision ?? 0) !== goal.revision)) return false
  row.profile = { ...profile, revision: profile.revision + 1 }
  if (card) cards.set(profile.id, card)
  if (goal) goals.set(goal.id, { ...goal, revision: goal.revision + 1 })
  if (transaction) transactions.set(profile.id, [transaction, ...(transactions.get(profile.id) ?? [])].slice(0, 100))
  if (key) operations.set(profile.id + key, fingerprint)
  return true
}

export async function updateAccount(id: string, path: string, input: Record<string, unknown>, idempotencyKey: string | null) {
  const key = idempotencyKey === null ? null : uuid(idempotencyKey)
  const goal = path === 'goals/join' ? uuid(input.goalId) : null
  const referral = path === 'consent' && input.referralCode !== undefined ? uuid(input.referralCode) : null
  const fingerprint = JSON.stringify([path, Object.entries(input).sort(([a],[b]) => a.localeCompare(b))])
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await snapshot(id, goal, key, referral)
    if (current.prior !== null) {
      if (current.prior !== fingerprint) throw new AccountError('Ключ уже использован для другой операции.', 409)
      return accountView(current)
    }
    const change = transact(current, path, input)
    if (await commit(change, key, fingerprint)) return getAccount(id)
  }
  throw new AccountError('Данные изменились. Повторите запрос.', 409)
}
