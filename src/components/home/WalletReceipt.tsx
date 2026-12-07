import { CheckCircle2, CircleDashed } from 'lucide-react'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatNumber } from '@/components/ui/format'
import { G, W, type WalletState } from './model'

function Row({
  label,
  hint,
  value,
  tone = 'default',
  strong,
}: {
  label: string
  hint?: string
  value: string
  tone?: 'default' | 'deficit' | 'muted'
  strong?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="min-w-0">
        <span className={cn('block text-[0.875rem]', strong ? 'font-semibold text-ink' : 'text-ink-2', tone === 'deficit' && 'font-semibold text-deficit-ink')}>
          {label}
        </span>
        {hint ? <span className="mt-0.5 block text-[0.75rem] text-ink-3">{hint}</span> : null}
      </dt>
      <dd
        className={cn(
          'num shrink-0 text-[0.9375rem] font-semibold',
          tone === 'deficit' && 'text-deficit-ink',
          tone === 'muted' && 'text-ink-3',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

/** Живая квитанция / журнал MyCap, синхронизирована с ползунком взноса. */
export function WalletReceipt({ s, urgentOn }: { s: WalletState; urgentOn: boolean }) {
  const done = s.contribution > 0
  const m = (v: number) => formatMoney(v, 2)

  return (
    <div className="rounded-[1.5rem] bg-paper-deep p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow text-ink-3">Журнал MyCap</p>
        <SourceTag status="Учебный пример" />
      </div>

      <div className="receipt-edge mt-5 bg-surface px-5 py-9 shadow-soft sm:px-7">
        <p className="text-[0.8125rem] text-ink-3">Учебная запись операции</p>
        <p className="mt-1 text-[1rem] font-semibold leading-snug">Взнос на цель «{G.title}»</p>

        <p className="num mt-5 text-[2.75rem] font-bold leading-none tracking-[-0.04em]" aria-live="polite">
          {formatNumber(s.contribution, 2)}
          <span className="ml-1.5 text-[0.4em] font-semibold tracking-normal text-ink-3">BYN</span>
        </p>

        <p
          className={cn(
            'mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.8125rem] font-semibold',
            done ? 'bg-growth/10 text-growth-ink' : 'bg-paper text-ink-3',
          )}
        >
          {done ? (
            <CheckCircle2 aria-hidden="true" size={15} strokeWidth={2} />
          ) : (
            <CircleDashed aria-hidden="true" size={15} strokeWidth={2} />
          )}
          {done ? 'Учебный перевод выполнен' : 'Взнос не выбран — перевода нет'}
        </p>

        <dl className="mt-6 divide-y divide-dashed divide-line-strong border-y border-dashed border-line-strong">
          <Row label="Доступно до выплаты" value={m(W.totalBudget)} />
          <Row
            label="Обязательные расходы"
            hint={`Метро ${formatNumber(W.metro, 2)} · продукты ${formatNumber(W.groceries, 2)} · запас ${formatNumber(W.priceGap, 2)}`}
            value={m(W.mandatoryTotal)}
          />
          <Row label="Взнос на поездку" value={m(s.contribution)} strong />
          <Row label="Личный резерв" value={m(s.reserve)} strong />
          {urgentOn ? (
            <>
              <Row label="Срочная трата" value={`−${m(s.urgent)}`} />
              <Row label="Резерв после траты" value={m(s.reserveAfter)} tone={s.reserveAfter === 0 ? 'muted' : 'default'} />
              {s.deficit > 0 ? <Row label="Дефицит" value={`−${m(s.deficit)}`} tone="deficit" /> : null}
            </>
          ) : null}
        </dl>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="eyebrow text-[0.625rem] text-ink-3">Расчёт</p>
            <p className="mt-1.5 text-[0.9375rem] font-bold">MyCap</p>
            <p className="mt-1 text-[0.75rem] leading-snug text-ink-3">сумма, назначение и статус в журнале</p>
          </div>
          <div>
            <p className="eyebrow text-[0.625rem] text-ink-3">Исполнение</p>
            <p className="mt-1.5 text-[0.9375rem] font-bold">Банк-партнёр</p>
            <p className="mt-1 text-[0.75rem] leading-snug text-ink-3">счёт, проверка личности, перевод</p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[0.8125rem] leading-snug text-ink-3">
        Ошибка расчёта или статуса — обращение в MyCap. Спорное списание — в банк.
      </p>
    </div>
  )
}

export default WalletReceipt
