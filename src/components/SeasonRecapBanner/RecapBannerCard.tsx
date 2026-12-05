import { Card } from '@/components/ui/card'
import { cn } from '@/utilities/cn'
import { IconChevronRight, IconHourglass, IconSparkles } from '@tabler/icons-react'
import Link from 'next/link'

type CardProps = {
  href: string
  title: string
  isPreview: boolean
  ready: boolean
  className?: string
}

export function RecapBannerCard({ href, title, isPreview, ready, className }: CardProps) {
  const linked = ready || isPreview
  const subtitle = ready
    ? 'Прожарка уже ждет на финише'
    : isPreview
      ? 'Тексты ещё не сгенерированы: npm run recap:generate'
      : 'Сезон завершён — итоги подводятся и появятся в ближайшее время'

  const card = (
    <Card variant="yellow-glow" corners="cut-corner-sm" className="p-0.5">
      <div className="flex items-center gap-4 px-4 py-3">
        {ready ? (
          <IconSparkles className="size-7 shrink-0 text-accent" />
        ) : (
          <IconHourglass className="size-7 shrink-0 text-accent" />
        )}
        <div className="min-w-0 flex-1">
          <div className="font-black uppercase tracking-wide">
            {title}
            {isPreview && (
              <span className="ml-2 font-mono text-[10px] font-bold text-muted-foreground">
                предпросмотр
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
        {linked && (
          <IconChevronRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
        )}
      </div>
    </Card>
  )

  if (!linked) return <div className={className}>{card}</div>

  return (
    <Link href={href} prefetch={false} className={cn('group block', className)}>
      {card}
    </Link>
  )
}
