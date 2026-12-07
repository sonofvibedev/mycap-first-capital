import type { Metadata } from 'next'
import { AppDemoWorkbench } from '@/components/app-demo/AppDemoWorkbench'

export const metadata: Metadata = {
  title: 'Приложение MyCap',
  description:
    'Интерактивный прототип мобильного приложения MyCap «Первый капитал»: кошелёк 100 BYN, общие цели с приватностью, приветственные бонусы 20 vs 16 BYN, журнал квитанций и профиль.',
}

export default function AppDemoPage() {
  return <AppDemoWorkbench />
}
