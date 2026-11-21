export type Tour = {
  slug: string
  title: string
  image: string
  days: string
  nights: number
  style: string
  season: string
  from: string
  group: string
  teaser: string
  summary: string
  includes: string[]
  excludes: string[]
  itinerary: { day: string; title: string; text: string }[]
  places: string[]
  featured?: boolean
}

export type TourCardData = Pick<
  Tour,
  'slug' | 'title' | 'image' | 'days' | 'style' | 'group' | 'teaser'
>
