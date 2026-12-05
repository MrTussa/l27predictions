import type { Payload } from 'payload'
import { describe, expect, it } from 'vitest'

import { calculateEventRewards } from '@/utilities/calculateEventRewards'

type Doc = Record<string, unknown> & { id: string }

function fakePayload(store: Record<string, Doc[]>) {
  const matches = (doc: Doc, where: Record<string, unknown> | undefined): boolean => {
    if (!where) return true
    if ('and' in where)
      return (where.and as Record<string, unknown>[]).every((w) => matches(doc, w))
    return Object.entries(where).every(([field, cond]) => {
      const { equals, in: list } = cond as { equals?: unknown; in?: unknown[] }
      if (equals !== undefined) return doc[field] === equals
      if (list) return list.includes(doc[field])
      return true
    })
  }
  return {
    findByID: async ({ collection, id }: { collection: string; id: string }) =>
      store[collection].find((d) => d.id === id),
    find: async ({
      collection,
      where,
    }: {
      collection: string
      where?: Record<string, unknown>
    }) => ({
      docs: store[collection].filter((d) => matches(d, where)),
    }),
    update: async ({ collection, id, data }: { collection: string; id: string; data: object }) => {
      Object.assign(
        store[collection].find((d) => d.id === id)!,
        data,
      )
    },
    create: async ({ collection, data }: { collection: string; data: object }) => {
      store[collection].push({ id: `new-${store[collection].length}`, ...data })
    },
  } as unknown as Payload
}

describe('calculateEventRewards', () => {
  it('повторное завершение события не начисляет очки второй раз', async () => {
    const store: Record<string, Doc[]> = {
      events: [
        {
          id: 'e1',
          name: 'Прогноз на сезон',
          status: 'completed',
          season: 2026,
          rewardType: 'points',
          questions: [{ questionType: 'yes-no', correctAnswer: 'yes', rewardPoints: 10 }],
        },
      ],
      'event-responses': [
        {
          id: 'r1',
          event: 'e1',
          user: 'u1',
          answers: [{ questionIndex: 0, selectedAnswer: 'yes' }],
        },
      ],
      'season-stats': [
        { id: 's1', user: 'u1', season: 2026, totalPoints: 50, seasonPredictionPoints: 0 },
      ],
      users: [],
    }
    const payload = fakePayload(store)

    await calculateEventRewards(payload, 'e1')
    await calculateEventRewards(payload, 'e1')

    expect(store['season-stats'][0]).toMatchObject({
      seasonPredictionPoints: 10,
      totalPointsWithSeasonPrediction: 60,
    })
  })
})
