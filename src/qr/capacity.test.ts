import { describe, expect, it } from 'vitest'
import { MAX_BYTES, fitsInQrCode, getCapacityReport } from './capacity'

describe('getCapacityReport', () => {
	it('reports bytes, size and version for short content', () => {
		expect(getCapacityReport('https://example.com', 'Q')).toEqual({
			bytes: 19,
			maxBytes: MAX_BYTES.Q,
			// Version 2 holds 20 bytes at level Q.
			moduleCount: 25,
			version: 2,
			status: 'ok',
		})
	})

	it('counts UTF-8 bytes, not characters', () => {
		expect(getCapacityReport('é', 'L').bytes).toBe(2)
		expect(getCapacityReport('😀', 'L').bytes).toBe(4)
	})

	it('flags codes denser than version 10', () => {
		expect(getCapacityReport('a'.repeat(500), 'Q').status).toBe('dense')
	})

	it('flags content that does not fit', () => {
		const report = getCapacityReport('a'.repeat(1274), 'H')
		expect(report.status).toBe('too-long')
		expect(report.moduleCount).toBeNull()
		expect(report.version).toBeNull()
	})
})

describe('fitsInQrCode', () => {
	it('depends on the error correction level', () => {
		const data = 'a'.repeat(2000)
		expect(fitsInQrCode(data, 'L')).toBe(true)
		expect(fitsInQrCode(data, 'Q')).toBe(false)
	})
})
