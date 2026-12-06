import { isAdmin } from '@/access'
import { Panel } from '@/components/Broadcast'
import { RecapEmpty, RecapLocked, RecapWarmup } from '@/components/RecapNotices'
import { Button } from '@/components/ui/button'
import { getServerSideUser } from '@/utilities/getServerSideUser'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getUserNickname } from '@/utilities/queries'
import { RECAP_MIN_PREDICTIONS } from '@/utilities/seasonRecap/buildSeasonRecap'
import { getSavedRecapTexts } from '@/utilities/seasonRecap/getRecapTexts'
import { getSeasonRecap, parseSeason } from '@/utilities/seasonRecap/getSeasonRecap'
import type { SeasonRecap } from '@/utilities/seasonRecap/types'
import { IconBrandTelegram, IconChevronLeft, IconDownload } from '@tabler/icons-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RecapDashboard } from './_components/RecapDashboard'

type Props = {
  params: Promise<{ id: string; season: string }>
}

export default async function SeasonRecapPage({ params }: Props) {
  const { id, season: seasonParam } = await params
  const season = parseSeason(seasonParam)
  if (!season) notFound()

  const [recap, { user: viewer }] = await Promise.all([
    getSeasonRecap(id, season),
    getServerSideUser(),
  ])
  if (!recap || recap.racesTotal === 0) notFound()

  // До финальной гонки итоги видят только админы — для проверки
  const isPreview = !recap.isSeasonComplete
  if (isPreview && !isAdmin(viewer)) return <RecapLocked recap={recap} />
  if (recap.predictions < RECAP_MIN_PREDICTIONS) return <RecapEmpty recap={recap} />

  // Тексты пишет скрипт заранее; без них итоги не показываем вовсе
  const texts = await getSavedRecapTexts(recap)
  if (!texts) return <RecapWarmup recap={recap} isOwner={viewer?.id === recap.user.id} />

  return (
    <div className="mx-auto max-w-450 space-y-6 px-4 py-6 md:px-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/user/${recap.user.id}`}
          className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-accent"
        >
          <IconChevronLeft className="size-4" />
          Профиль
        </Link>
        <Link
          href={`/recap/${recap.season}`}
          prefetch={false}
          className="font-mono text-xs uppercase tracking-widest text-accent transition-colors hover:text-foreground"
        >
          Номинации сезона →
        </Link>
        {isPreview && (
          <span className="border border-accent/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
            Предпросмотр для админов · откроется после финала ({recap.racesCompleted}/
            {recap.racesTotal})
          </span>
        )}
      </div>

      <RecapDashboard recap={recap} texts={texts} licence={<Licence recap={recap} />} />
    </div>
  )
}

function Licence({ recap }: { recap: SeasonRecap }) {
  const path = `/user/${recap.user.id}/recap/${recap.season}`
  // Версия в адресе сбрасывает кэш браузера, когда меняется статистика
  const imageUrl = `${path}/licence?v=${encodeURIComponent(recap.fingerprint)}`
  const pageUrl = `${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}${path}`
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(`Мои итоги сезона ${recap.season} в L27`)}`

  return (
    <Panel bodyClassName="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* PNG уже собран сервером под нужный размер — next/image его только пережмёт */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={`Суперлицензия прогнозиста ${recap.user.nickname}`}
        width={1200}
        height={630}
        loading="lazy"
        className="h-auto w-full"
      />
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Карточка для чата. Она же появится в превью, если отправить ссылку на эту страницу в
          Telegram.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Button asChild>
            <a href={imageUrl} download={`l27-superlicense-${recap.season}.png`}>
              <IconDownload />
              Скачать PNG
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={shareUrl} target="_blank" rel="noopener noreferrer">
              <IconBrandTelegram />
              Поделиться
            </a>
          </Button>
        </div>
      </div>
    </Panel>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, season: seasonParam } = await params
  const season = parseSeason(seasonParam)
  const nickname = season ? await getUserNickname(id) : null
  if (!season || !nickname) return { title: 'Итоги сезона' }

  const path = `/user/${id}/recap/${season}`
  const title = `Итоги сезона ${season} — ${nickname}`
  const description = `Прозвище, любимый пилот, главный предатель и суперлицензия ${nickname} в чемпионате прогнозов L27`
  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      description,
      url: path,
      images: [
        { url: `${path}/licence`, width: 1200, height: 630, alt: `Суперлицензия ${nickname}` },
      ],
    }),
  }
}
