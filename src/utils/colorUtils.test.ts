import { describe, expect, it } from 'vitest'
import { getContrastRatio, hasLowContrast } from './colorUtils'

describe('getContrastRatio', () => {
	it('is 21 for black on white', () => {
		expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
	})

	it('is 1 for identical colours', () => {
		expect(getContrastRatio('#336699', '#336699')).toBeCloseTo(1, 5)
	})

	it('does not depend on argument order', () => {
		const forward = getContrastRatio('#1e1b4b', '#f8fafc')
		const reverse = getContrastRatio('#f8fafc', '#1e1b4b')
		expect(forward).not.toBeNull()
		expect(forward).toBeCloseTo(reverse as number, 10)
	})

	it('matches the WCAG reference value for #767676 on white', () => {
		expect(getContrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
	})

	it('accepts 3-digit hex, upper case, missing # and whitespace', () => {
		const expected = getContrastRatio('#ff0000', '#ffffff')
		expect(getContrastRatio('#f00', '#fff')).toBeCloseTo(expected as number, 10)
		expect(getContrastRatio('FF0000', 'FFFFFF')).toBeCloseTo(expected as number, 10)
		expect(getContrastRatio(' #ff0000 ', '#ffffff')).toBeCloseTo(expected as number, 10)
	})

	it('returns null when either colour is not valid hex', () => {
		expect(getContrastRatio('red', '#ffffff')).toBeNull()
		expect(getContrastRatio('#000000', '#12345')).toBeNull()
		expect(getContrastRatio('#gggggg', '#ffffff')).toBeNull()
		expect(getContrastRatio('', '')).toBeNull()
	})
})

describe('hasLowContrast', () => {
	it('is false for black on white', () => {
		expect(hasLowContrast('#000000', '#ffffff')).toBe(false)
	})

	it('is true below a 3:1 ratio', () => {
		expect(hasLowContrast('#ffff00', '#ffffff')).toBe(true)
		expect(hasLowContrast('#777777', '#888888')).toBe(true)
	})

	it('flips at the 3:1 threshold', () => {
		// #999999 on white is about 2.85:1, #949494 on white about 3.03:1
		expect(hasLowContrast('#999999', '#ffffff')).toBe(true)
		expect(hasLowContrast('#949494', '#ffffff')).toBe(false)
	})

	it('is true for identical colours', () => {
		expect(hasLowContrast('#123456', '#123456')).toBe(true)
	})

	it('is false when a colour cannot be parsed', () => {
		expect(hasLowContrast('not-a-colour', '#ffffff')).toBe(false)
	})
})
