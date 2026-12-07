import { HomeHero } from '@/components/home/HomeHero'
import { ProblemBreakdown } from '@/components/home/ProblemBreakdown'
import { HomeExperience } from '@/components/home/HomeExperience'
import { NextChapters } from '@/components/home/NextChapters'

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <ProblemBreakdown />
      <HomeExperience />
      <NextChapters />
    </>
  )
}
