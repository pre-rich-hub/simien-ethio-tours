'use client'

import { useTourFilters } from '../hooks/useTourFilters'
import { TourFilters } from './TourFilters'
import { Reveal } from '@/components/common/Reveal'
import { TourCard } from '@/features/tours/components/TourCard'
import { type TourCardData } from '@/features/tours/types/tour.types'

export function ToursGrid({ tours }: { tours: TourCardData[] }) {
  const { filters, active, groupRef, choose, visible, labelFor, emptyLabel } =
    useTourFilters(tours)

  return (
    <div>
      <TourFilters
        filters={filters}
        active={active}
        groupRef={groupRef}
        choose={choose}
        labelFor={labelFor}
      />

      <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tour, i) => (
          <Reveal key={tour.slug} delay={(i % 3) * 90}>
            <TourCard tour={tour} />
          </Reveal>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="py-16 text-center text-muted-foreground">{emptyLabel}</p>
      )}
    </div>
  )
}
