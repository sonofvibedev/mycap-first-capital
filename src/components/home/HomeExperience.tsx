'use client'

import { useState } from 'react'
import { W } from './model'
import { WalletSimulator } from './WalletSimulator'
import { GroupGoalDemo } from './GroupGoalDemo'

/**
 * Связывает симулятор кошелька и демонстрацию групповой цели общим состоянием взноса:
 * сдвиг ползунка наверху сразу пересчитывает долю и прогресс «60 из 120 BYN» в групповой цели.
 */
export function HomeExperience() {
  const [contribution, setContribution] = useState<number>(W.defaultContribution)
  const [urgentOn, setUrgentOn] = useState<boolean>(true)

  return (
    <>
      <WalletSimulator
        contribution={contribution}
        onContribution={setContribution}
        urgentOn={urgentOn}
        onUrgent={setUrgentOn}
      />
      <GroupGoalDemo contribution={contribution} onContribution={setContribution} />
    </>
  )
}

export default HomeExperience
