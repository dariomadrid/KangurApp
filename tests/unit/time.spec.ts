import { formatSecondsToMMSS, formatSecondsToReadable } from '@/utils/time'

describe('formatSecondsToReadable', () => {
  it('includes hours when the session lasts an hour or more', () => {
    expect(formatSecondsToReadable(9134)).toBe('2 hores 32 min 14 segons')
    expect(formatSecondsToReadable(3725)).toBe('1 hora 2 min 5 segons')
  })
})

describe('formatSecondsToMMSS', () => {
  it('formats seconds less than a minute as 00:SS', () => {
    expect(formatSecondsToMMSS(5)).toBe('00:05')
  })

  it('formats minutes and seconds correctly', () => {
    expect(formatSecondsToMMSS(75)).toBe('01:15')
    expect(formatSecondsToMMSS(3605)).toBe('60:05')
  })
})
