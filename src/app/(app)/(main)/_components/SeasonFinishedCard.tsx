import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconTrophy } from '@tabler/icons-react'
import Link from 'next/link'

export function SeasonFinishedCard({ season }: { season: number }) {
  return (
    <Card variant="elevated" corners="cut-corner" className="h-full">
      <div className="flex h-full flex-col justify-center gap-6 px-6 text-center">
        <IconTrophy className="mx-auto size-12 text-accent" />
        <div className="space-y-2">
          <h2 className="text-2xl font-bold uppercase tracking-wide">Сезон {season} завершён</h2>
          <p className="text-muted-foreground">
            Спасибо за прогнозы! Смотрите итоги сезона и финальную таблицу — увидимся в новом сезоне
          </p>
        </div>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={`/recap/${season}`}>Итоги сезона</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/leaderboard?season=${season}`}>Финальная таблица</Link>
          </Button>
        </div>
      </div>
    </Card>
  )
}
