import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { plural } from '@/utilities/plural'
import type { SeasonRecap } from '@/utilities/seasonRecap/types'
import { IconFlag, IconHourglass } from '@tabler/icons-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

type Progress = Pick<SeasonRecap, 'season' | 'racesCompleted' | 'racesTotal'>

function RecapNotice({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <div className="px-4 py-12 md:px-16">
      <Card variant="gray" corners="cut-corner" className="mx-auto max-w-xl">
        <div className="flex flex-col items-center gap-4 px-6 py-4 text-center">
          {icon}
          <h1 className="text-2xl font-bold uppercase leading-snug tracking-wide">{title}</h1>
          {children}
        </div>
      </Card>
    </div>
  )
}

function FinalStandingsButton({ season }: { season: number }) {
  return (
    <Button asChild variant="outline">
      <Link href={`/leaderboard?season=${season}`}>Финальная таблица</Link>
    </Button>
  )
}

export function RecapLocked({ recap }: { recap: SeasonRecap }) {
  const left = recap.racesTotal - recap.racesCompleted
  const progress = Math.round((recap.racesCompleted / recap.racesTotal) * 100)

  return (
    <RecapNotice
      icon={<IconHourglass className="size-12 text-accent" />}
      title={`Итоги сезона ${recap.season}`}
    >
      <p className="text-muted-foreground">
        Откроются после финальной гонки. Стюарды уже разбирают прогнозы{' '}
        <b className="text-foreground">{recap.user.nickname}</b>.
      </p>
      <div className="w-full space-y-2">
        <div className="h-2 w-full bg-muted">
          <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Прошло {recap.racesCompleted} из {recap.racesTotal} · осталось {left}{' '}
          {plural(left, ['гонка', 'гонки', 'гонок'])}
        </div>
      </div>
      <Button asChild variant="outline">
        <Link href="/predictions">К прогнозам</Link>
      </Button>
    </RecapNotice>
  )
}

export function RecapWarmup({ recap, isOwner }: { recap: SeasonRecap; isOwner: boolean }) {
  return (
    <RecapNotice
      icon={<IconFlag className="size-12 text-accent" />}
      title={
        isOwner
          ? 'Твои итоги на разогревочном круге'
          : `Итоги ${recap.user.nickname} на разогревочном круге`
      }
    >
      <p className="text-muted-foreground">
        Сезон {recap.season} завершён! Итоги подводятся — они появятся в ближайшее время.
      </p>
      <FinalStandingsButton season={recap.season} />
    </RecapNotice>
  )
}

export function RecapEmpty({ recap }: { recap: SeasonRecap }) {
  const nick = <b className="text-foreground">{recap.user.nickname}</b>
  return (
    <RecapNotice
      icon={<IconFlag className="size-12 text-muted-foreground" />}
      title={recap.predictions === 0 ? `Итоги сезона ${recap.season}` : 'Сошёл с дистанции'}
    >
      {recap.predictions === 0 ? (
        <p className="text-muted-foreground">
          У {nick} нет ни одного прогноза на завершённые гонки этого сезона — итоги подводить не из
          чего.
        </p>
      ) : (
        <p className="text-muted-foreground">
          {nick}: {recap.predictions} {plural(recap.predictions, ['прогноз', 'прогноза', 'прогнозов'])}
          , {recap.points} {plural(recap.points, ['очко', 'очка', 'очков'])}
          {recap.rank && `, ${recap.rank}-е место`}
          {recap.droppedOut && ` — пропал после этапа «${recap.droppedOut.lastRace.name}»`}. Стюарды
          записали DNF: на итоги сезона не хватило круга.
        </p>
      )}
      <Button asChild variant="outline">
        <Link href={`/user/${recap.user.id}`}>В профиль</Link>
      </Button>
    </RecapNotice>
  )
}

export function CommunityLocked({ recap }: { recap: Progress }) {
  return (
    <RecapNotice
      icon={<IconHourglass className="size-12 text-accent" />}
      title={`Итоги сезона ${recap.season}`}
    >
      <p className="text-muted-foreground">
        Номинации сезона откроются после финальной гонки: прошло {recap.racesCompleted} из{' '}
        {recap.racesTotal}.
      </p>
    </RecapNotice>
  )
}

export function CommunityWarmup({ season }: { season: number }) {
  return (
    <RecapNotice
      icon={<IconFlag className="size-12 text-accent" />}
      title="Итоги сезона на разогревочном круге"
    >
      <p className="text-muted-foreground">
        Сезон {season} завершён! Итоги подводятся — они появятся в ближайшее время.
      </p>
      <FinalStandingsButton season={season} />
    </RecapNotice>
  )
}
