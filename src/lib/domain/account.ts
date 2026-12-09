import { balanceAfter } from './budget'
import { CARD_CONFIG, EMPLOYER_CONFIG, PARTNER_OFFERS, type AutoSave, type PartnerId } from '../../data/partner-card-config'
import { payrollQuote, quotePurchase } from './account-money'

export type Preset = 'student' | 'employee' | 'custom'
export interface Permissions { hideBalance: boolean; autoSave: boolean; gapAlerts: boolean }
interface Profile {
  id: string; revision: number; full_name: string; nickname: string; avatar_url: string | null
  permissions_json: Permissions; bank_consent_at: string | null; employer_id: string | null
  employment_status: 'student' | 'employed'; balance: number; reserve_floor: number
  last_payroll_month: string | null; referred_by: string | null
  referred_employer: string | null; referral_activated: boolean
  earned_for_referrer: number; earned_for_employer: number
}
interface Card {
  id: string; profile_id: string; card_type: 'virtual' | 'plastic_ordered'; is_salary_card: boolean
  auto_save_mode: AutoSave['mode']; auto_save_value: number; goal_id: string | null
  loyalty_tier: 'student' | 'salary'; referral_code: string; points: number
}
interface Goal {
  id: string; owner_id: string; revision: number; kind: 'personal' | 'group'; title: string
  target_amount: number; current_amount: number; deadline: string | null; is_private_balance: true
  members: Record<string, number>
}
interface Transaction {
  id: string; profile_id: string; card_id: string | null; goal_id: string | null
  kind: 'contribution' | 'purchase' | 'expense' | 'payroll'
  amount: number; auto_saved_amount: number; discount_amount: number; withdrawn_amount: number
  partner_name: string | null; bonus_earned: number; created_at: string
}
export interface AccountSnapshot {
  profile: Profile; card: Card | null; goals: Goal[]; transactions: Transaction[]
  extraGoal: Goal | null; prior: string | null
  referrer: {id: string; employer_id: string | null} | null
  referrals: {count: number; points: number; employerBonus: number}
}
export interface AccountChange {
  profile: Profile; card: Card | null; goal: Goal | null; transaction: Transaction | null
}
export class AccountError extends Error {
  status: number
  constructor(message: string, status = 400) { super(message); this.status = status }
}
export function textValue(value: unknown, max: number) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max || /[\u0000-\u001f\u007f]/u.test(value))
    throw new AccountError('Проверьте длину и содержание текстового поля')
  return value.trim()
}
export function uuid(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value))
    throw new AccountError('Требуется идентификатор UUID')
  return value.toLowerCase()
}
function amount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0 || value > 100_000_000)
    throw new AccountError('Сумма должна быть от 1 до 100 000 000 копеек')
  return value
}
function booleanValue(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new AccountError('Ожидается логическое значение')
  return value
}
function obj(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new AccountError('Ожидается объект')
  return value as Record<string, unknown>
}
function saving(input: Record<string, unknown>): AutoSave {
  if (input.mode === 'percent' && CARD_CONFIG.percentOptions.some(n => n === input.value))
    return { mode: 'percent', value: input.value as 3 | 5 | 10 }
  if (input.mode === 'roundup' && CARD_CONFIG.roundupOptions.some(n => n === input.value))
    return { mode: 'roundup', value: input.value as 1 | 5 }
  throw new AccountError('Выберите предложенный процент или шаг округления')
}

export function createProfile(preset: unknown, input: Record<string, unknown>): Profile {
  if (preset !== 'student' && preset !== 'employee' && preset !== 'custom') throw new AccountError('Неизвестный пресет')
  const employed = preset === 'employee'
  return {
    id: crypto.randomUUID(), revision: 0,
    full_name: input.fullName === undefined ? (preset === 'custom' ? '' : 'Алексей Иванов') : textValue(input.fullName, 100),
    nickname: input.nickname === undefined ? (preset === 'custom' ? 'Участник' : 'Алексей') : textValue(input.nickname, 32),
    permissions_json: { hideBalance: true, autoSave: false, gapAlerts: true },
    avatar_url: null, bank_consent_at: null, employer_id: employed ? EMPLOYER_CONFIG.id : null,
    employment_status: employed ? 'employed' : 'student', balance: 5000, reserve_floor: 2000,
    last_payroll_month: null, referred_by: null, referred_employer: null,
    referral_activated: false, earned_for_referrer: 0, earned_for_employer: 0,
  }
}

export function transact(snapshot: AccountSnapshot, path: string, input: Record<string, unknown>, now = new Date()): AccountChange {
  const profile = structuredClone(snapshot.profile)
  let card = snapshot.card && { ...snapshot.card }
  let goal: Goal | null = null
  let transaction: Transaction | null = null
  const timestamp = now.toISOString()
  function memberGoal(id: unknown): Goal {
    const key = uuid(id)
    const found = snapshot.goals.find(g => g.id === key)
    if (!found || !Object.hasOwn(found.members, profile.id)) throw new AccountError('Цель недоступна', 404)
    return structuredClone(found)
  }
  function activeCard(): Card {
    if (!card || !profile.bank_consent_at) throw new AccountError('Сначала подтвердите открытие учебного счёта', 409)
    return card
  }
  function record(kind: Transaction['kind'], sum: number): Transaction {
    return { id: crypto.randomUUID(), profile_id: profile.id, card_id: card?.id ?? null,
      goal_id: goal?.id ?? null, kind, amount: sum, auto_saved_amount: 0, discount_amount: 0,
      withdrawn_amount: 0, partner_name: null, bonus_earned: 0, created_at: timestamp }
  }
  switch (path) {
    case 'profile': {
      if ('fullName' in input) profile.full_name = textValue(input.fullName, 100)
      if ('nickname' in input) profile.nickname = textValue(input.nickname, 32)
      if ('permissions' in input) {
        for (const [k,v] of Object.entries(obj(input.permissions))) {
          if (!Object.hasOwn(profile.permissions_json,k)) throw new AccountError('Неизвестное разрешение')
          profile.permissions_json[k as keyof Permissions] = booleanValue(v)
        }
      }
      break
    }
    case 'avatar':
      profile.avatar_url = textValue(input.storedUrl, 750_000)
      break
    case 'consent': {
      if (!booleanValue(input.granted)) { profile.bank_consent_at = null; break }
      if (input.referralCode !== undefined) {
        if (card) throw new AccountError('Реферальный код принимается при первом выпуске карты', 409)
        if (!snapshot.referrer || snapshot.referrer.id === profile.id) throw new AccountError('Реферальный код недействителен')
        profile.referred_by = snapshot.referrer.id
        profile.referred_employer = snapshot.referrer.employer_id
      }
      profile.bank_consent_at ??= timestamp
      const salary = profile.employment_status === 'employed'
      card ??= { id: crypto.randomUUID(), profile_id: profile.id, card_type: 'virtual', is_salary_card: salary,
        auto_save_mode: 'percent', auto_save_value: CARD_CONFIG.percentOptions[0], goal_id: null,
        loyalty_tier: salary ? 'salary' : 'student', referral_code: crypto.randomUUID(), points: 0 }
      break
    }
    case 'employment': {
      const employed = booleanValue(input.employed)
      profile.employer_id = employed ? EMPLOYER_CONFIG.id : null
      profile.employment_status = employed ? 'employed' : 'student'
      if (card) { card.is_salary_card = employed; card.loyalty_tier = employed ? 'salary' : 'student' }
      break
    }
    case 'card/plastic':
      activeCard().card_type = 'plastic_ordered'
      break
    case 'card': {
      const current = activeCard()
      const policy = saving(obj(input.autoSave))
      current.auto_save_mode = policy.mode
      current.auto_save_value = policy.value
      current.goal_id = input.goalId === null ? null : memberGoal(input.goalId).id
      break
    }
    case 'goals': {
      const kind = input.kind
      if (kind !== 'personal' && kind !== 'group') throw new AccountError('Выберите тип цели')
      let deadline: string | null = null
      if (input.deadline != null) {
        deadline = textValue(input.deadline, 10)
        const time = Date.parse(deadline + 'T00:00:00Z')
        if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !Number.isFinite(time) || new Date(time).toISOString().slice(0,10) !== deadline)
          throw new AccountError('Срок указывается календарной датой YYYY-MM-DD')
      }
      goal = { id: crypto.randomUUID(), owner_id: profile.id, kind, title: textValue(input.title, 80),
        target_amount: amount(input.targetAmount), current_amount: 0, deadline, revision: 0,
        is_private_balance: true, members: { [profile.id]: 0 } }
      break
    }
    case 'goals/join':
      if (!snapshot.extraGoal || snapshot.extraGoal.id !== uuid(input.goalId) || snapshot.extraGoal.kind !== 'group')
        throw new AccountError('Групповая цель недоступна', 404)
      goal = structuredClone(snapshot.extraGoal)
      goal.members[profile.id] ??= 0
      break
    case 'goals/contribute': {
      activeCard()
      goal = memberGoal(input.goalId)
      const sum = amount(input.amount)
      if (sum > balanceAfter(profile.balance, profile.reserve_floor) || sum > goal.target_amount - goal.current_amount)
        throw new AccountError('Взнос превышает свободный остаток или сумму до цели', 409)
      profile.balance -= sum
      goal.members[profile.id] += sum
      goal.current_amount += sum
      transaction = record('contribution', sum)
      break
    }
    case 'purchases': {
      const current = activeCard()
      const partner = input.partnerId
      if (partner != null && (typeof partner !== 'string' || !Object.hasOwn(PARTNER_OFFERS, partner))) throw new AccountError('Неизвестный партнёр')
      const partnerId = (partner ?? null) as PartnerId | null
      goal = current.goal_id && profile.permissions_json.autoSave ? memberGoal(current.goal_id) : null
      let quote
      try {
        quote = quotePurchase({ price: amount(input.amount), balance: profile.balance,
          reserveFloor: profile.reserve_floor, partnerId, goalRemaining: goal ? goal.target_amount - goal.current_amount : 0,
          autoSave: goal ? saving({ mode: current.auto_save_mode, value: current.auto_save_value }) : null })
      } catch (e) { if (e instanceof RangeError) throw new AccountError(e.message,409); throw e }
      profile.balance -= quote.charged + quote.saved
      current.points += quote.points
      if (goal) { goal.current_amount += quote.saved; goal.members[profile.id] += quote.saved }
      transaction = { ...record('purchase', quote.charged), auto_saved_amount: quote.saved, discount_amount: quote.discount,
        bonus_earned: quote.points, partner_name: partnerId ? PARTNER_OFFERS[partnerId].name : null }
      if (partnerId && profile.referred_by && !profile.referral_activated) {
        profile.referral_activated = true
        profile.earned_for_referrer = EMPLOYER_CONFIG.cardReferralPoints * 100
        profile.earned_for_employer = profile.referred_employer ? EMPLOYER_CONFIG.referralBonus * 100 : 0
      }
      break
    }
    case 'expenses': {
      activeCard()
      const sum = amount(input.amount)
      if (input.goalId != null) goal = memberGoal(input.goalId)
      const shortfall = Math.max(0, sum - profile.balance)
      if (shortfall > (goal?.members[profile.id] ?? 0)) throw new AccountError('Не хватает денег и собственных накоплений', 409)
      if (goal) { goal.current_amount -= shortfall; goal.members[profile.id] -= shortfall }
      profile.balance += shortfall - sum
      transaction = { ...record('expense',sum), withdrawn_amount: shortfall }
      break
    }
    case 'payroll': {
      if (!activeCard().is_salary_card) throw new AccountError('Для зачисления нужен зарплатный проект', 409)
      const month = timestamp.slice(0,7)
      if (profile.last_payroll_month === month) throw new AccountError('Учебная зарплата за этот месяц уже выплачена', 409)
      const { net } = payrollQuote()
      profile.balance += net
      profile.last_payroll_month = month
      transaction = record('payroll', net)
      break
    }
    default: throw new AccountError('Метод не найден', 404)
  }
  return { profile, card, goal, transaction }
}

export function accountView(s: AccountSnapshot) {
  const p = s.profile
  return {
    profile: { id: p.id, fullName: p.full_name, nickname: p.nickname, avatarUrl: p.avatar_url,
      permissions: p.permissions_json, bankConsentAt: p.bank_consent_at, employmentStatus: p.employment_status,
      balance: p.balance, reserveFloor: p.reserve_floor, gapAlert: p.permissions_json.gapAlerts && p.balance < p.reserve_floor },
    card: p.bank_consent_at && s.card ? { id: s.card.id, type: s.card.card_type, name: CARD_CONFIG.name, isSalaryCard: s.card.is_salary_card,
      autoSave: saving({ mode: s.card.auto_save_mode, value: s.card.auto_save_value }), goalId: s.card.goal_id,
      loyaltyTier: s.card.loyalty_tier, referralCode: s.card.referral_code, points: s.card.points + s.referrals.points } : null,
    goals: s.goals.map(g => ({ id: g.id, title: g.title, kind: g.kind, targetAmount: g.target_amount,
      currentAmount: g.current_amount, remaining: g.target_amount - g.current_amount, deadline: g.deadline,
      memberCount: Object.keys(g.members).length, myContribution: g.members[p.id], isOwner: p.id === g.owner_id })),
    transactions: s.transactions, referrals: s.referrals,
    employer: p.employer_id ? { ...EMPLOYER_CONFIG, payroll: payrollQuote() } : null,
  }
}
export type AccountView = ReturnType<typeof accountView>
