import { isAdmin } from '@/access'
import { CommunityLocked, CommunityWarmup } from '@/components/RecapNotices'
import { getServerSideUser } from '@/utilities/getServerSideUser'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getSavedCommunityTexts } from '@/utilities/seasonRecap/getRecapTexts'
import { getCommunityRecap, parseSeason } from '@/utilities/seasonRecap/getSeasonRecap'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CommunityView } from './_components/CommunityView'

type Props = {
  params: Promise<{ season: string }>
}

export default async function CommunityRecapPage({ params }: Props) {
  const { season: seasonParam } = await params
  const season = parseSeason(seasonParam)
  if (!season) notFound()

  const [recap, { user: viewer }] = await Promise.all([
    getCommunityRecap(season),
    getServerSideUser(),
  ])
  if (recap.racesTotal === 0) notFound()

  const isPreview = !recap.isSeasonComplete
  if (isPreview && !isAdmin(viewer)) {
    return <CommunityLocked recap={recap} />
  }

  const texts = await getSavedCommunityTexts(recap)
  if (!texts) {
    return <CommunityWarmup season={season} />
  }

  return (
    <div className="mx-auto max-w-450 space-y-6 px-4 py-6 md:px-16">
      {isPreview && (
        <span className="inline-block border border-accent/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
          Предпросмотр для админов · откроется после финала ({recap.racesCompleted}/
          {recap.racesTotal})
        </span>
      )}
      <CommunityView recap={recap} texts={texts} viewerId={viewer?.id ?? null} />
    </div>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { season } = await params
  const title = `Итоги сезона ${season}`
  const description =
    'Номинации сезона чемпионата прогнозов L27: чемпион, снайпер, верный фанат и самый смелый прогноз'
  return {
    title,
    description,
    openGraph: mergeOpenGraph({ title, description, url: `/recap/${season}` }),
  }
}
