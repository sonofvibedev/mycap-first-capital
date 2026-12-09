import { balanceAfter, groupTotals } from './budget'
import { QUEST_RULES, SIMULATOR_CONFIG as S } from '../../data/simulator'
import { CARD_CONFIG, PARTNER_OFFERS, type PartnerId } from '../../data/partner-card-config'
import { payrollQuote, quotePurchase } from './account-money'

export type QuestActor = { id: string; nickname: string; employed: boolean }
export type QuestRound = 1 | 2 | 3 | 4
export type QuestTurn =
  | { round: 1; amount: number }
  | { round: 2; skip: true }
  | { round: 2; partnerId: PartnerId; price: number; percent: 3 | 5 | 10 }
  | { round: 3 }
  | { round: 4; bonus: 'cash' | 'discount' | 'salary' }
export interface QuestOptions {
  mode?: 'live' | 'solo'
  size?: number
  goal?: string
  targetPerPerson?: number
}
interface Player {
  profileId: string | null
  name: string
  employed: boolean
  balance: number
  contribution: number
  purchase: ReturnType<typeof quotePurchase> | null
  turns: QuestTurn[]
}
export interface Quest {
  id: string
  code: string
  mode: 'live' | 'solo'
  size: number
  goal: string
  targetPerPerson: number
  round: 0 | QuestRound | 5
  players: Player[]
  revision: number
  expiresAt: string
}

export class QuestError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max
}
function player(profileId: string | null, name: string, employed: boolean): Player {
  return { profileId, name, employed, balance: S.freePool * 100, contribution: 0, purchase: null, turns: [] }
}
export function createQuest(owner: QuestActor, opts: Record<string, unknown>, code: string, id: string): Quest {
  const { mode = 'live', size = S.defaultTeamSize, goal = QUEST_RULES.defaultGoal, targetPerPerson = S.ticketPrice * 100 } = opts
  if ((mode !== 'live' && mode !== 'solo') || !integer(size, S.minTeamSize, S.maxTeamSize) ||
      typeof goal !== 'string' || !goal.trim() || goal.trim().length > 80 || !integer(targetPerPerson, 1, 10000000))
    throw new QuestError(400, 'Проверьте размер группы, название и стоимость цели.')
  const players = [player(owner.id, owner.nickname, owner.employed)]
  if (mode === 'solo') {
    while (players.length < size) players.push(player(null, 'Друг ' + players.length, false))
  }
  return {
    id, code, size, mode, goal: goal.trim(), targetPerPerson, players,
    round: mode === 'solo' ? 1 : 0, revision: 1, expiresAt: new Date(Date.now() + 86400000).toISOString(),
  }
}
function member(game: Quest, id: string) {
  const p = game.players.find(p => p.profileId === id)
  if (!p) throw new QuestError(403, 'Сначала присоединитесь к комнате.')
  return p
}
export function joinQuest(game: Quest, actor: QuestActor) {
  if (game.players.some(p => p.profileId === actor.id)) return
  if (game.round !== 0 || game.players.length >= game.size) throw new QuestError(409, 'Набор участников закрыт.')
  game.players.push(player(actor.id, actor.nickname, actor.employed))
  game.revision++
}
export function startQuest(game: Quest, id: string) {
  if (game.players[0].profileId !== id) throw new QuestError(403, 'Начать квест может создатель комнаты.')
  if (game.players.length < S.minTeamSize) throw new QuestError(409, 'Подождите ещё одного участника.')
  if (game.round === 0) { game.round = 1; game.revision++ }
}

function parseTurn(data: Record<string, unknown>): QuestTurn {
  const { round, amount, skip, price, percent, partnerId, bonus } = data
  if (round === 1 && integer(amount, 0, S.freePool * 100)) return { round, amount }
  if (round === 2) {
    if (skip === true) return { round, skip }
    if (integer(price, 1, 10000000) && CARD_CONFIG.percentOptions.some(n => n === percent) &&
        typeof partnerId === 'string' && Object.hasOwn(PARTNER_OFFERS, partnerId))
      return { round, partnerId: partnerId as PartnerId, price, percent: percent as 3 | 5 | 10 }
  }
  if (round === 3) return { round }
  if (round === 4 && (bonus === 'cash' || bonus === 'discount' || bonus === 'salary')) return { round, bonus }
  throw new QuestError(400, 'Проверьте номер раунда и параметры хода.')
}

function applyTurn(game: Quest, p: Player, turn: QuestTurn) {
  switch (turn.round) {
    case 1:
      if (balanceAfter(p.balance, turn.amount) < QUEST_RULES.reserveFloor) throw new QuestError(409, 'Оставьте 10 BYN в резерве.')
      p.balance -= turn.amount
      p.contribution += turn.amount
      break
    case 2:
      if ('skip' in turn) break
      try {
        p.purchase = quotePurchase({
          balance: p.balance, reserveFloor: QUEST_RULES.reserveFloor, partnerId: turn.partnerId,
          price: turn.price, autoSave: { mode: 'percent', value: turn.percent },
          goalRemaining: Math.max(0, game.targetPerPerson - p.contribution),
        })
      } catch {
        throw new QuestError(409, 'Средств на покупку недостаточно.')
      }
      p.balance -= p.purchase.charged + p.purchase.saved
      p.contribution += p.purchase.saved
      break
    case 3:
      if (p === game.players[0]) {
        const cost = S.urgentShock * 100
        const refund = Math.min(p.contribution, Math.max(0, cost - p.balance))
        p.balance += refund - cost
        p.contribution -= refund
      }
      break
    case 4:
      if (turn.bonus === 'salary' && !p.employed) throw new QuestError(409, 'Зарплатный проект доступен сотрудникам участника.')
      if (turn.bonus === 'cash') p.balance += S.cashBonus * 100
      if (turn.bonus === 'salary') p.balance += payrollQuote(QUEST_RULES.salaryPayment).net
  }
  p.turns.push(turn)
}

function botDecision(round: QuestRound): QuestTurn {
  switch (round) {
    case 1: return { round, amount: 3000 }
    case 2: return { round, skip: true }
    case 3: return { round }
    case 4: return { round, bonus: 'discount' }
  }
}
export function takeTurn(game: Quest, id: string, data: Record<string, unknown>) {
  const p = member(game, id)
  const turn = parseTurn(data)
  const previous = p.turns[turn.round - 1]
  if (previous && JSON.stringify(parseTurn(previous)) === JSON.stringify(turn)) return
  if (previous || game.round !== turn.round) throw new QuestError(409, 'Обновите комнату: этот ход недоступен.')
  applyTurn(game, p, turn)
  for (const bot of game.players.filter(p => p.profileId === null && p.turns.length < turn.round))
    applyTurn(game, bot, botDecision(turn.round))
  if (game.players.every(p => p.turns.length === turn.round)) game.round++
  game.revision++
}

export function viewQuest(game: Quest, id: string) {
  const p = member(game, id)
  const members = game.players.map((m, seat) => ({
    seat, name: m.name, contribution: m.contribution, ready: game.round > 0 && m.turns.length >= Math.min(4, game.round),
  }))
  const cost = game.players.reduce((sum, m) => {
    const last = m.turns[3]
    return sum + Math.max(0, game.targetPerPerson - (game.round === 5 && last?.round === 4 && last.bonus === 'discount' ? S.partnerDiscount * 100 : 0))
  }, 0)
  const { total: saved, remaining } = groupTotals(cost, members.map(m => m.contribution))
  const controlCost = game.targetPerPerson + (members.length - 1) * Math.max(0, game.targetPerPerson - S.partnerDiscount * 100)
  const controlSaved = 3000 * members.length - 1000
  return {
    room: {
      code: game.code, mode: game.mode, goal: game.goal, size: game.size, targetPerPerson: game.targetPerPerson,
      phase: game.round === 0 ? 'lobby' as const : game.round === 5 ? 'finished' as const : 'playing' as const,
      round: game.round, revision: game.revision, expiresAt: game.expiresAt, members, saved, cost, remaining,
      result: game.round === 5 ? { saved, cost, remaining,
        control: { saved: controlSaved, cost: controlCost, remaining: Math.max(0, controlCost - controlSaved) },
      } : null,
    },
    me: {
      seat: game.players.indexOf(p), owner: game.players[0] === p, balance: p.balance, contribution: p.contribution,
      reserveFloor: QUEST_RULES.reserveFloor, employed: p.employed, purchase: p.purchase, turns: p.turns,
      card: CARD_CONFIG.name, shockExpense: game.round >= 3 && p === game.players[0] ? S.urgentShock * 100 : 0,
    },
  }
}
export type QuestView = ReturnType<typeof viewQuest>
