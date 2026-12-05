import { Heading, Panel } from '@/components/Broadcast'
import { LeaderboardTable } from '@/components/LeaderboardTable'
import { PointsEvolutionChart } from '@/components/PointsEvolutionChart'
import { SeasonSwitcher } from '@/components/SeasonSwitcher'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getActiveSeason, getSeasons } from '@/utilities/queries'
import type { Metadata } from 'next'
import { cacheLife, cacheTag } from 'next/cache'
import { RaceRatingsSection } from './_components/RaceRatingsSection'
import { SeasonPodium } from './_components/SeasonPodium'
import { getLeaderboardData } from './_lib/getLeaderboardData'

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>
}) {
  const { season: requested } = await searchParams
  const [activeSeason, seasons] = await Promise.all([getActiveSeason(), getSeasons()])
  const season = seasons.find((s) => String(s) === requested) ?? activeSeason

  return <LeaderboardView season={season} seasons={seasons} />
}

async function LeaderboardView({ season, seasons }: { season: number; seasons: number[] }) {
  'use cache'
  cacheTag('season-stats', 'races')
  cacheLife('hours')

  const { usersProgress, completedRaces, ratedRaces, seasonPodium, standings } =
    await getLeaderboardData(season)

  return (
    <div className="px-4 md:px-16 py-6 space-y-6 max-w-450 mx-auto">
      <h1 className="sr-only">Таблица лидеров</h1>
      <SeasonSwitcher seasons={seasons} current={season} basePath="/leaderboard" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <SeasonPodium entries={seasonPodium} season={season} />
          <RaceRatingsSection races={ratedRaces} />
        </div>

        {completedRaces.length > 0 && usersProgress.length > 0 && (
          <Panel className="h-full">
            <Heading index="03" aside="топ-10 по очкам">
              Гонка за титул
            </Heading>
            <PointsEvolutionChart races={completedRaces} usersProgress={usersProgress} />
          </Panel>
        )}
      </div>

      <div className="mx-auto w-full max-w-6xl">
        <Heading index="04" aside="▲▼ — за последнюю гонку">
          Таблица чемпионата
        </Heading>
        <LeaderboardTable entries={standings} />
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  title: 'Таблица лидеров',
  description: 'Таблица лидеров чемпионата по прогнозам Формулы 1',
  openGraph: mergeOpenGraph({ title: 'Таблица лидеров', url: '/leaderboard' }),
}
