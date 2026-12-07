import type { Metadata } from 'next'
import { PresentationDeck } from '@/components/presentation/PresentationDeck'

export const metadata: Metadata = {
  title: 'Режим презентации (17 сцен)',
  description:
    'Широкоэкранный слайд-дек для защиты проекта MyCap «Первый капитал» на проекторе: 17 сцен, 4 спикера, 20 минут, навигация клавишами, полный экран и скрытая шпаргалка докладчика.',
}

export default function PresentationPage() {
  return <PresentationDeck />
}
