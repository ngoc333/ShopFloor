import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppNavigation } from '@/core/navigation/useAppNavigation'
import { LoadingState } from '@/shared/components/feedback/LoadingState'
import { ErrorState } from '@/shared/components/feedback/ErrorState'
import { useDigitalTwinStatusQuery } from '@/features/digital-twin/digitalTwin.hooks'
import type { DigitalTwinFactoryMatrix, DigitalTwinLineGroup, DigitalTwinStatusColor } from '@/features/digital-twin/digitalTwin.types'
import { AppHeader } from '@/shared/components/layout/AppHeader'

const moduleNames = ['Mfg L/T', 'EMD DSF', 'SCADA', 'DQMS', 'TMS', 'Budget', 'HR', 'Value Capture', 'Policy deployment', 'MMS', 'CMMS', 'PCC']
const cityCards = ['Vinh Cuu', 'Long Thanh', 'Tan Phu']

function cellClasses(status: DigitalTwinStatusColor) {
  if (status === 'GREEN') {
    return 'bg-[#00A019] text-white'
  }

  if (status === 'YELLOW') {
    return 'bg-[#F2F200] text-black'
  }

  if (status === 'RED') {
    return 'bg-[#FF0E07] text-white'
  }

  return 'bg-[#B7B7B7] text-black'
}

function factoryTitle(factory: DigitalTwinFactoryMatrix) {
  return factory.factoryCode === 'LT' ? 'Long Thanh' : `Factory ${factory.factoryCode.slice(1)}`
}

function lineNameFontSize(lineName: string) {
  return lineName.replace('\n', '').length > 1 ? '32px' : '40px'
}

function FactoryIndicatorRow({ factory }: { factory: DigitalTwinFactoryMatrix }) {
  return (
    <div className="rounded-md bg-[#18204A] p-1.5 text-center text-black">
      <div className="border border-[#5DBBC3] bg-[#AAE4EA] py-2 text-[1.6rem] font-bold leading-none">{factoryTitle(factory)}</div>
      <div className="flex items-center justify-center gap-4 py-4">
        <span className="h-11 w-11 rounded-full bg-[#22B51B]" />
        <span className="h-11 w-11 rounded-full bg-[#F4EF00]" />
        <span className="h-11 w-11 rounded-full bg-[#FF0E07]" />
      </div>
    </div>
  )
}

function MatrixHeader() {
  return (
    <div className="grid grid-cols-[60px_50px_repeat(4,47px)] gap-px bg-white text-center text-[11px] font-bold text-black">
      <div className="bg-white" />
      <div className="flex h-[25px] items-center justify-center bg-white">Line</div>
      <div className="flex h-[25px] items-center justify-center bg-white">Prod</div>
      <div className="flex h-[25px] items-center justify-center bg-white">SB</div>
      <div className="flex h-[25px] items-center justify-center bg-white">Pred</div>
      <div className="flex h-[25px] items-center justify-center bg-white">TMS</div>
    </div>
  )
}

function LineGroupCard({ lineGroup, onOpen }: { lineGroup: DigitalTwinLineGroup; onOpen: () => void }) {
  const rowCount = lineGroup.stations.length
  const groupHeight = rowCount * 27 + Math.max(0, rowCount - 1)

  return (
    <div className="mt-[5px] bg-white">
      <div className="flex gap-px bg-white">
        <button
          className="flex w-[60px] shrink-0 cursor-pointer items-center justify-center bg-black px-1 text-center text-[2rem] font-bold leading-none text-white"
          onClick={onOpen}
          style={{ height: `${groupHeight}px` }}
        >
          <span className="whitespace-pre-line leading-none" style={{ fontSize: lineNameFontSize(lineGroup.lineName) }}>
            {lineGroup.lineName}
          </span>
        </button>

        <div className="grid flex-1 gap-px bg-white">
          {lineGroup.stations.map((station) => (
            <div key={`${lineGroup.statusLineCode}-${station.displayIndex}`} className="grid grid-cols-[50px_repeat(4,47px)] gap-px bg-white">
              <div
                className="flex h-[27px] items-center justify-center bg-black text-[11px] font-bold text-white"
              >
                {station.displayIndex}
              </div>
              {station.cells.map((cell) => (
                <div
                  key={cell.key}
                  className={`flex h-[27px] items-center justify-center text-[11px] font-bold ${cellClasses(cell.status)}`}
                  title={`${cell.label}: ${cell.qty || '-'}`}
                >
                  {cell.qty}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FactoryColumn({ factory, onOpenLine }: { factory: DigitalTwinFactoryMatrix; onOpenLine: (lineGroup: DigitalTwinLineGroup) => void }) {
  return (
    <div className="border border-[#D0D0D0] bg-white">
      <MatrixHeader />
      {factory.lineGroups.map((lineGroup) => (
        <LineGroupCard key={`${factory.factoryCode}-${lineGroup.statusLineCode}-${lineGroup.navigationLineNo}`} lineGroup={lineGroup} onOpen={() => onOpenLine(lineGroup)} />
      ))}
    </div>
  )
}

export default function OverviewPage() {
  const navigation = useAppNavigation()
  const statusQuery = useDigitalTwinStatusQuery()
  const { t } = useTranslation()

  const data = statusQuery.data
  const orderedFactories = useMemo(() => data?.factories ?? [], [data?.factories])

  if (statusQuery.isLoading) {
    return <LoadingState title={t('digitalTwin.title')} description={t('digitalTwin.subtitle')} />
  }

  if (statusQuery.isError) {
    return <ErrorState title={t('digitalTwin.title')} description={statusQuery.error.message} />
  }

  if (!data) {
    return null
  }

  return (
    <section className='min-h-screen overflow-auto bg-[#DCDCDC] p-0 text-black'>
      <div className="mx-auto w-full min-w-[1920px] max-w-[1920px] bg-[#DCDCDC]">
        <AppHeader
          title="Digital Twin"
          backFallbackPath="/digital-twin"
        />
        <div className="grid h-[140px] grid-cols-[210px_204px_204px_204px_repeat(12,90px)] gap-x-[2px] bg-white px-[3px] pt-0">
          <div className="grid grid-rows-[41px_87px]">
            <div className="flex items-center justify-center border-2 border-white bg-[#37C56E] text-[15.75px] font-bold text-white">Breaking News</div>
            <div className="grid grid-rows-[30px_29px_28px] border border-[#9E9E9E] bg-[#E7E7E7]">
              <div className="flex items-center justify-center border-b border-[#A8A8A8] bg-[#C7D4A3] font-serif text-[20px] font-bold italic">Budget</div>
              <div className="grid grid-cols-2">
                <div className="flex items-center justify-center border-r border-white bg-[#08B6F3] text-[14px] font-bold text-white">Direct</div>
                <div className="flex items-center justify-center bg-[#08B6F3] text-[14px] font-bold text-white">Production</div>
              </div>
              <div className="grid grid-cols-2 text-[18px] font-bold">
                <div className="flex items-center justify-center gap-2">- 1 % <span className="text-[#E5D300]">↑</span></div>
                <div className="flex items-center justify-center gap-2">16 % <span className="text-red-600">↓</span></div>
              </div>
            </div>
          </div>

          {cityCards.map((city) => (
            <div key={city} className="grid grid-rows-[41px_87px]">
              <div className="flex items-center justify-center border-2 border-white bg-[#00C8F5] text-[15.75px] font-bold text-white">{city}</div>
              <div className="flex items-center justify-center border border-[#A9A9A9] bg-[linear-gradient(135deg,#d6ecff,#8ad5ff)] text-center text-sm font-semibold text-[#0f005f]">
                {city}
                <br />
                Map
              </div>
            </div>
          ))}

          {moduleNames.map((moduleName) => (
            <div key={moduleName} className="grid grid-rows-[41px_87px]">
              <div className="flex items-center justify-center border-2 border-white bg-[#37C56E] px-1 text-center font-serif text-[12px] font-bold italic text-white">
                {moduleName}
              </div>
              <button className="m-[3px] flex items-center justify-center border border-[#B9C6D1] bg-[linear-gradient(135deg,#ffffff,#dfe7f2)] text-center text-[11px] font-semibold text-[#18204A]">
                {moduleName}
              </button>
            </div>
          ))}
        </div>

        <div className="grid h-[133px] grid-cols-[319px_319px_319px_319px_319px_325px] gap-x-0 bg-[#DCDCDC] pt-px">
          {orderedFactories.map((factory) => (
            <FactoryIndicatorRow key={factory.factoryCode} factory={factory} />
          ))}
        </div>

        <div className="grid grid-cols-[319px_319px_319px_319px_319px_325px] gap-x-0 bg-[#DCDCDC] pt-px">
          {orderedFactories.map((factory) => (
            <FactoryColumn
              key={factory.factoryCode}
              factory={factory}
              onOpenLine={(lineGroup) =>
                navigation.navigateToScreenWithBack('dsfNos.main4Line', {
                  routeParams: { lineCode: lineGroup.navigationLineNo },
                  queryParams: { lineName: lineGroup.lineName.replace(/\n/g, '') },
                  label: 'Digital Twin',
                }, {
                  trigger: 'digitalTwin.line.click',
                  sourceScreenKey: 'digitalTwin.overview',
                  sourceLabel: 'Digital Twin',
                })
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}
