import { isAdmin } from '@/access'
import type { User } from '@/payload-types'
import { getUserSeasonStats } from '@/utilities/queries'
import { RECAP_MIN_PREDICTIONS } from '@/utilities/seasonRecap/buildSeasonRecap'
import { findPersonalTexts } from '@/utilities/seasonRecap/getRecapTexts'
import { getRecapSeasonProgress } from '@/utilities/seasonRecap/getSeasonRecap'
import { RecapBannerCard } from './RecapBannerCard'

type Props = {
  userId: string
  viewer: User | null
  previewForAdmins?: boolean
  className?: string
}

export async function SeasonRecapBanner({
  userId,
  viewer,
  previewForAdmins = true,
  className,
}: Props) {
  const progress = await getRecapSeasonProgress()
  if (progress.completed === 0) return null

  const isPreview = !progress.isComplete
  if (isPreview && !(previewForAdmins && isAdmin(viewer))) return null

  const [stats, texts] = await Promise.all([
    getUserSeasonStats(userId, progress.season, 0),
    findPersonalTexts(userId, progress.season),
  ])
  if ((stats?.predictionsCount ?? 0) < RECAP_MIN_PREDICTIONS) return null

  return (
    <RecapBannerCard
      href={`/user/${userId}/recap/${progress.season}`}
      title={`${viewer?.id === userId ? 'Твои итоги' : 'Итоги'} сезона ${progress.season}`}
      isPreview={isPreview}
      ready={!!texts}
      className={className}
    />
  )
}
