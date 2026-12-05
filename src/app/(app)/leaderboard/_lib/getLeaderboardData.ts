import type { Race } from '@/payload-types'
import { normalizeID } from '@/utilities/normalizeID'
import { getActiveSeason, getAllSeasonStats, getRaceList } from '@/utilities/queries'
import { isRaceCompleted } from '@/utilities/raceStatus'

export type UserProgress = {
  userId: string
  nickname: string
  chartColor: string
  pointsByRace: number[]
  cumulativePoints: number[]
}

export type PodiumEntry = {
  userId: string
  nickname: string
  chartColor: string
  equippedNicknameEffect: string | null
  totalPoints: number
  perfectPredictions: number
}

export type LeaderboardEntry = {
  id: string
  nickname: string
  chartColor: string
  equippedNicknameEffect?: string | null
  totalPoints: number
  totalPredictions: number
  perfectPredictions: number
  averagePoints: number
  currentStreak: number
  bestStreak: number
  /** Сколько мест отыграл (+) или потерял (−) за последнюю гонку; null — гонок ещё мало */
  positionChange: number | null
}

type RaceListItem = Awaited<ReturnType<typeof getRaceList>>[number]

export type LeaderboardData = {
  season: number
  usersProgress: UserProgress[]
  completedRaces: Pick<Race, 'id' | 'name' | 'round'>[]
  ratedRaces: RaceListItem[]
  seasonPodium: PodiumEntry[]
  standings: LeaderboardEntry[]
}

export async function getLeaderboardData(year?: number): Promise<LeaderboardData> {
  const currentYear = year ?? (await getActiveSeason())

  const [seasonStats, allRaces] = await Promise.all([
    getAllSeasonStats({ year: currentYear, depth: 1 }),
    getRaceList(currentYear),
  ])

  const completedRaces = allRaces.filter((race) => isRaceCompleted(race))

  const ratedRaces = allRaces.filter((race) => {
    const total =
      (race.rating?.ratingBad ?? 0) +
      (race.rating?.ratingNormal ?? 0) +
      (race.rating?.ratingGood ?? 0)
    return total > 0
  })

  const top10Stats = seasonStats.slice(0, 10)

  const usersProgress: UserProgress[] = top10Stats.map((stat) => {
    const user = typeof stat.user === 'object' ? stat.user : null

    const historyMap = new Map(
      stat.raceHistory?.map((history) => {
        const raceId = typeof history.race === 'object' ? history.race.id : history.race
        return [raceId, history]
      }) || [],
    )

    const pointsByRace = completedRaces.map((race) => {
      const history = historyMap.get(race.id)
      return history?.points || 0
    })

    let lastCumulative = 0
    const cumulativePoints = completedRaces.map((race) => {
      const history = historyMap.get(race.id)
      if (history) {
        lastCumulative = history.cumulativePoints
      }
      return lastCumulative
    })

    return {
      userId: user?.id || '',
      nickname: user?.nickname || user?.email || 'Unknown',
      chartColor: user?.chartColor || '#FFDF2C',
      pointsByRace,
      cumulativePoints,
    }
  })

  const seasonPodium: PodiumEntry[] = seasonStats.slice(0, 3).map((stat) => {
    const user = typeof stat.user === 'object' ? stat.user : null
    return {
      userId: user?.id || '',
      nickname: user?.nickname || user?.email || 'Unknown',
      chartColor: user?.chartColor || '#FFDF2C',
      equippedNicknameEffect: user?.equippedNicknameEffect || null,
      totalPoints: stat.totalPointsWithSeasonPrediction ?? 0,
      perfectPredictions: stat.perfectPredictions ?? 0,
    }
  })

  // Место до последней гонки: общий счёт без очков за неё
  const lastRace = completedRaces.at(-1)
  const lastRacePoints = (stat: (typeof seasonStats)[number]) =>
    stat.raceHistory?.find((history) => normalizeID(history.race) === lastRace?.id)?.points ?? 0
  const totals = seasonStats.map((stat) => stat.totalPointsWithSeasonPrediction ?? 0)
  const previousTotals = seasonStats.map((stat, i) => totals[i] - lastRacePoints(stat))
  const rankIn = (list: number[], value: number) => 1 + list.filter((v) => v > value).length

  const standings: LeaderboardEntry[] = seasonStats.map((stat, i) => {
    const user = typeof stat.user === 'object' ? stat.user : null
    return {
      id: user?.id || '',
      nickname: user?.nickname || user?.email || 'Unknown',
      chartColor: user?.chartColor || '#FFDF2C',
      equippedNicknameEffect: user?.equippedNicknameEffect || null,
      totalPoints: stat.totalPointsWithSeasonPrediction,
      totalPredictions: stat.predictionsCount,
      perfectPredictions: stat.perfectPredictions,
      averagePoints: stat.predictionsCount > 0 ? stat.totalPoints / stat.predictionsCount : 0,
      currentStreak: stat.currentStreak,
      bestStreak: stat.bestStreak,
      positionChange:
        completedRaces.length > 1
          ? rankIn(previousTotals, previousTotals[i]) - rankIn(totals, totals[i])
          : null,
    }
  })

  return {
    season: currentYear,
    usersProgress,
    completedRaces: completedRaces.map(({ id, name, round }) => ({ id, name, round })),
    ratedRaces,
    seasonPodium,
    standings,
  }
}
