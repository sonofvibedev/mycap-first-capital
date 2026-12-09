'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Scale, ShieldCheck } from 'lucide-react'
import {
  CONTROL_EXAMPLE_TEAM,
  CONTROL_EXPECTED_SUMMARY,
  computeTeamBoard,
  type SimulatorTeamBoard,
} from '@/data/simulator'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatPercent, withSign } from '@/components/ui/format'

export interface ControlComparisonProps {
  playerBoard: SimulatorTeamBoard
  onLoadControl?: () => void
}

const CONTROL_BOARD = computeTeamBoard(CONTROL_EXAMPLE_TEAM, 'КОНТРОЛЬ')

const ALTERNATIVE_BOARD = computeTeamBoard(
  [
    { ...CONTROL_EXAMPLE_TEAM[0], bonus: 'discount' },
    CONTROL_EXAMPLE_TEAM[1],
    CONTROL_EXAMPLE_TEAM[2],
  ],
  'АЛЬТЕРНАТИВА',
)

export function ControlComparison({ playerBoard, onLoadControl }: ControlComparisonProps) {
  const [showAlternative, setShowAlternative] = useState(false)

  const refBoard = showAlternative ? ALTERNATIVE_BOARD : CONTROL_BOARD
  const playerYou = playerBoard.members[0]
  const refYou = refBoard.members[0]

  const diffSaved = playerBoard.saved - refBoard.saved
  const diffRemaining = playerBoard.remaining - refBoard.remaining
  const diffBalance = playerYou.balance - refYou.balance

  return (
    <section
      aria-labelledby="control-comparison-title"
      className="rounded-[2rem] bg-ink p-5 text-white shadow-float sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-6">
        <div className="max-w-[54ch]">
          <p className="eyebrow text-reserve">Сверка со сценой 16</p>
          <h3 id="control-comparison-title" className="type-h3 mt-2 text-white">
            Сравнение с контрольным учебным примером на троих
          </h3>
          <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-white/75">
            В эталонном примере все трое отложили по 30&nbsp;BYN. У первого участника возникла срочная трата
            30&nbsp;BYN: он покрыл 20&nbsp;BYN из резерва, вернул 10&nbsp;BYN из взноса и выбрал денежную выплату
            16&nbsp;BYN, а двое друзей выбрали скидку 20&nbsp;BYN на билет.
          </p>
        </div>
        <SourceTag status={CONTROL_EXPECTED_SUMMARY.status} source="сцена 16 · эталон 80 / 140 BYN" tone="dark" />
      </div>

      {/* Переключатель: базовый контрольный пример vs альтернатива со скидкой */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Вариант эталона для сравнения"
          className="inline-flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            aria-pressed={!showAlternative}
            onClick={() => setShowAlternative(false)}
            className={cn(
              'min-h-[48px] rounded-full px-5 text-left text-[0.875rem] font-semibold transition-colors duration-300 ease-out-soft sm:text-center',
              !showAlternative
                ? 'bg-accent text-obsidian font-bold'
                : 'bg-white/10 text-white/80 ring-1 ring-white/15 hover:bg-white/15',
            )}
          >
            Эталон: выплата 16&nbsp;BYN (80 из 140)
          </button>
          <button
            type="button"
            aria-pressed={showAlternative}
            onClick={() => setShowAlternative(true)}
            className={cn(
              'min-h-[48px] rounded-full px-5 text-left text-[0.875rem] font-semibold transition-colors duration-300 ease-out-soft sm:text-center',
              showAlternative
                ? 'bg-reserve text-obsidian'
                : 'bg-white/10 text-white/80 ring-1 ring-white/15 hover:bg-white/15',
            )}
          >
            Альтернатива: скидка 20&nbsp;BYN (80 из 120)
          </button>
        </div>

        {onLoadControl ? (
          <button
            type="button"
            onClick={onLoadControl}
            className="min-h-[48px] rounded-full bg-white/10 px-5 text-[0.875rem] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            Подставить решения эталона
          </button>
        ) : null}
      </div>

      {/* Таблица-сверка двух исходов */}
      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        {/* Ваша команда */}
        <div className="rounded-[1.25rem] bg-white/[0.06] p-5 ring-1 ring-white/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow text-white/65">Ваш результат</span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem] font-semibold',
                playerYou.isSolvent ? 'bg-growth/25 text-obsidian' : 'bg-deficit/30 text-obsidian',
              )}
            >
              {playerYou.isSolvent ? (
                <ShieldCheck aria-hidden="true" size={14} strokeWidth={1.85} />
              ) : (
                <AlertTriangle aria-hidden="true" size={14} strokeWidth={1.85} />
              )}
              {playerYou.isSolvent ? 'Личный баланс без дефицита' : 'Личный дефицит'}
            </span>
          </div>

          <dl className="mt-5 divide-y divide-white/10 text-[0.9375rem]">
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Собрано на поездку</dt>
              <dd className="num text-lg font-bold text-white">
                {formatMoney(playerBoard.saved)}{' '}
                <span className="text-sm font-medium text-white/60">
                  из {formatMoney(playerBoard.cost)} ({formatPercent(playerBoard.coveredPercent, 0)})
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Осталось добрать группе</dt>
              <dd className="num text-lg font-bold text-reserve">{formatMoney(playerBoard.remaining)}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Ваш личный остаток</dt>
              <dd
                className={cn(
                  'num text-lg font-bold',
                  playerYou.balance < 0 ? 'text-deficit' : 'text-white',
                )}
              >
                {formatMoney(playerYou.balance)}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Остатки тройки</dt>
              <dd className="num font-semibold text-white/90">
                {playerBoard.members.map((m) => m.balance).join(' / ')} BYN
              </dd>
            </div>
          </dl>
        </div>

        {/* Эталонный расчёт */}
        <div className="rounded-[1.25rem] bg-white/[0.04] p-5 ring-1 ring-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow text-reserve">
              {showAlternative ? 'Альтернатива со скидкой' : 'Контрольный пример'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.75rem] font-semibold text-white/85">
              <Scale aria-hidden="true" size={14} strokeWidth={1.75} />
              3 участника
            </span>
          </div>

          <dl className="mt-5 divide-y divide-white/10 text-[0.9375rem]">
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Собрано на поездку</dt>
              <dd className="num text-lg font-bold text-white">
                {formatMoney(refBoard.saved)}{' '}
                <span className="text-sm font-medium text-white/60">
                  из {formatMoney(refBoard.cost)} ({formatPercent(refBoard.coveredPercent, 0)})
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Осталось добрать группе</dt>
              <dd className="num text-lg font-bold text-white">{formatMoney(refBoard.remaining)}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Остаток 1-го участника</dt>
              <dd className="num text-lg font-bold text-white">{formatMoney(refYou.balance)}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
              <dt className="text-white/70">Остатки тройки</dt>
              <dd className="num font-semibold text-white/90">
                {refBoard.members.map((m) => m.balance).join(' / ')} BYN
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Разница в 3 коротких показателях */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/[0.06] px-4 py-3.5">
          <p className="text-[0.75rem] uppercase tracking-[0.1em] text-white/60">Разница в собранном</p>
          <p className="num mt-1 text-lg font-bold text-white">
            {diffSaved === 0 ? 'Совпадает (0 BYN)' : withSign(formatMoney(diffSaved), diffSaved)}
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.06] px-4 py-3.5">
          <p className="text-[0.75rem] uppercase tracking-[0.1em] text-white/60">До цели относительно эталона</p>
          <p className="num mt-1 text-lg font-bold text-white">
            {diffRemaining === 0
              ? 'Совпадает (0 BYN)'
              : diffRemaining < 0
                ? `${formatMoney(Math.abs(diffRemaining))} ближе`
                : `${formatMoney(diffRemaining)} дальше`}
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.06] px-4 py-3.5">
          <p className="text-[0.75rem] uppercase tracking-[0.1em] text-white/60">Ваш личный резерв vs эталон</p>
          <p className="num mt-1 text-lg font-bold text-white">
            {diffBalance === 0 ? 'Совпадает (0 BYN)' : withSign(formatMoney(diffBalance), diffBalance)}
          </p>
        </div>
      </div>

      <p className="mt-5 flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-white/75">
        <CheckCircle2 aria-hidden="true" size={17} strokeWidth={1.75} className="mt-0.5 shrink-0 text-reserve" />
        <span>
          {showAlternative
            ? CONTROL_EXPECTED_SUMMARY.alternativeComparison.explanation
            : 'Ситуация показывает главный принцип MyCap: приложению важно объяснять одновременно и общий прогресс поездки, и личный остаток на повседневные расходы.'}
        </span>
      </p>
    </section>
  )
}

export default ControlComparison
