import { SeasonSwitcher } from '@/components/SeasonSwitcher'
import { UserStats } from '@/components/UserStats'
import { getServerSideUser } from '@/utilities/getServerSideUser'
import { getTimezone } from '@/utilities/getTimezone'
import { getProfileData, getSeasons } from '@/utilities/queries'

export async function AccountStats({ season: requested }: { season?: string }) {
  const [{ user }, timeZone, seasons] = await Promise.all([
    getServerSideUser(),
    getTimezone(),
    getSeasons(),
  ])

  if (!user) {
    return <div>Не авторизован</div>
  }

  const data = await getProfileData(
    user.id,
    seasons.find((s) => String(s) === requested),
  )

  return (
    <>
      <SeasonSwitcher
        seasons={seasons}
        current={data.season}
        basePath="/account"
        params={{ tab: 'stats' }}
        className="mb-6"
      />
      <UserStats
      user={{
        id: user.id,
        nickname: user.nickname,
        chartColor: user.chartColor,
        telegramUsername: user.telegramUsername ?? null,
      }}
      data={data}
      isOwnProfile={true}
      timeZone={timeZone}
      />
    </>
  )
}
