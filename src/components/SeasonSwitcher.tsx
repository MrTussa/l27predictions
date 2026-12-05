import { cn } from '@/utilities/cn'
import Link from 'next/link'

type Props = {
  seasons: number[]
  current: number
  basePath: string
  params?: Record<string, string>
  className?: string
}

export function SeasonSwitcher({ seasons, current, basePath, params, className }: Props) {
  if (seasons.length < 2) return null

  return (
    <nav aria-label="Сезон" className={cn('flex flex-wrap gap-2', className)}>
      {seasons.map((season) => (
        <Link
          key={season}
          href={`${basePath}?${new URLSearchParams({ ...params, season: String(season) })}`}
          aria-current={season === current ? 'page' : undefined}
          className={cn(
            'border px-3 py-1 font-mono text-sm tabular-nums transition-colors',
            season === current
              ? 'border-accent bg-accent text-accent-foreground'
              : 'border-border text-muted-foreground hover:border-accent hover:text-accent',
          )}
        >
          {season}
        </Link>
      ))}
    </nav>
  )
}
