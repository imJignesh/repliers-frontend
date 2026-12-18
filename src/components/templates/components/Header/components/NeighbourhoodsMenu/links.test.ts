import routes from '@configs/routes'

import { cities, isWithin, torontoAll, torontoDistricts } from './links'

// routes.listings is /r/locations in production and /locations on localhost.
const L = routes.listings

describe('Neighbourhoods menu links', () => {
  const all = [torontoAll, ...torontoDistricts, ...cities]

  it('has Toronto + 9 districts + 17 cities, all under the locations route', () => {
    expect(torontoDistricts).toHaveLength(9)
    expect(cities).toHaveLength(17)
    expect(new Set(all.map((l) => l.href)).size).toBe(27)
    all.forEach((l) => expect(l.href).toMatch(new RegExp(`^${L}/[a-z/-]+$`)))
  })

  it('lists cities A to Z', () => {
    const labels = cities.map((c) => c.label)
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)))
  })

  it('uses the agreed special-case links', () => {
    expect(torontoDistricts.find((d) => d.label === 'Midtown')?.href).toBe(
      `${L}/toronto/midtown-central`
    )
    expect(cities.find((c) => c.label === 'Hamilton')?.href).toBe(
      `${L}/hamilton`
    )
    expect(cities.find((c) => c.label === 'Ottawa')?.href).toBe(`${L}/ottawa`)
  })

  it('isWithin matches the page and pages below it only', () => {
    expect(isWithin(`${L}/toronto`, torontoAll.href)).toBe(true)
    expect(isWithin(`${L}/toronto/downtown/x`, `${L}/toronto/downtown`)).toBe(
      true
    )
    expect(isWithin(`${L}/toronto-east`, torontoAll.href)).toBe(false)
    expect(isWithin(null, torontoAll.href)).toBe(false)
  })
})
