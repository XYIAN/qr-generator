import { describe, expect, it } from 'vitest'
import {
	getMinimumSize,
	isQuietZoneTooSmall,
	quietZoneToPixels,
	shouldRoundModules,
} from './quietZone'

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

describe('shouldRoundModules', () => {
	it('keeps whole-pixel modules when each module is at least 2 px', () => {
		expect(shouldRoundModules(1024, 100, 29)).toBe(true)
		expect(shouldRoundModules(256, 20, 41)).toBe(true)
	})

	it('switches to fractional modules when rounding down would leave under 2 px', () => {
		// 128 px, 121 modules: Math.floor would give 1 px (or 0) per module.
		expect(shouldRoundModules(128, 4, 121)).toBe(false)
		expect(shouldRoundModules(96, 2, 77)).toBe(false)
	})
})

describe('getMinimumSize', () => {
	it('gives every module and the quiet zone 2 px by default', () => {
		expect(getMinimumSize(25, 4)).toBe(66)
		expect(getMinimumSize(25, 4, 1)).toBe(33)
		expect(getMinimumSize(25, -1)).toBe(50)
	})
})
