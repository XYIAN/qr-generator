import { describe, expect, it } from 'vitest'
import { isQuietZoneTooSmall, quietZoneToPixels } from './quietZone'

describe('quietZoneToPixels', () => {
	it('solves size = (modules + 2 * zone) * moduleSize for the margin', () => {
		// 25 modules + 2 * 4 = 33 modules across 330 px: 10 px per module.
		expect(quietZoneToPixels(4, 330, 25)).toBe(40)
	})

	it('rounds to whole pixels', () => {
		expect(quietZoneToPixels(4, 1024, 29)).toBe(Math.round(4096 / 37))
	})

	it('is 0 for no quiet zone or nonsense input', () => {
		expect(quietZoneToPixels(0, 1024, 29)).toBe(0)
		expect(quietZoneToPixels(4, 0, 29)).toBe(0)
		expect(quietZoneToPixels(4, 1024, 0)).toBe(0)
		expect(quietZoneToPixels(-1, 1024, 29)).toBe(0)
	})
})

describe('isQuietZoneTooSmall', () => {
	it('warns below four modules', () => {
		expect(isQuietZoneTooSmall(3)).toBe(true)
		expect(isQuietZoneTooSmall(4)).toBe(false)
		expect(isQuietZoneTooSmall(8)).toBe(false)
	})
})
