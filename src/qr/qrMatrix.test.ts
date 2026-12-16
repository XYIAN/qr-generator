import qrcode from 'qrcode-generator'
import { describe, expect, it } from 'vitest'
import {
	detectQrMode,
	getLargestModuleCount,
	getModuleCount,
	toQrByteString,
} from './qrMatrix'

describe('toQrByteString', () => {
	it('leaves ASCII unchanged', () => {
		expect(toQrByteString('https://example.com/?q=1')).toBe(
			'https://example.com/?q=1',
		)
	})

	it('spells out multi-byte characters as their UTF-8 bytes', () => {
		expect(toQrByteString('é')).toBe('Ã©')
		expect(toQrByteString('日')).toBe('æ\u0097¥')
		expect(toQrByteString('😀')).toBe('ð\u009f\u0098\u0080')
	})

	it('round-trips through a UTF-8 decoder', () => {
		const text = 'Zoë, Łódź, 東京, 😀'
		const bytes = Uint8Array.from(toQrByteString(text), (char) =>
			char.charCodeAt(0),
		)
		expect(new TextDecoder().decode(bytes)).toBe(text)
	})
})

describe('detectQrMode', () => {
	it('matches the modes qr-code-styling picks', () => {
		expect(detectQrMode('0123456789')).toBe('Numeric')
		expect(detectQrMode('HTTPS://EXAMPLE.COM')).toBe('Alphanumeric')
		expect(detectQrMode('https://example.com')).toBe('Byte')
	})
})

describe('getModuleCount', () => {
	it('is 21 (version 1) for short data', () => {
		expect(getModuleCount('hi', 'L')).toBe(21)
	})

	it('grows with the data and with the error correction level', () => {
		const data = 'https://example.com/a/fairly/long/path?with=query&and=more'
		const low = getModuleCount(data, 'L') as number
		const high = getModuleCount(data, 'H') as number
		expect(high).toBeGreaterThan(low)
		expect((high - 17) % 4).toBe(0)
	})

	it('matches the version boundaries of byte mode', () => {
		// Version 1 holds 17 bytes at L and 7 at H.
		expect(getModuleCount('a'.repeat(17), 'L')).toBe(21)
		expect(getModuleCount('a'.repeat(18), 'L')).toBe(25)
		expect(getModuleCount('a'.repeat(7), 'H')).toBe(21)
		expect(getModuleCount('a'.repeat(8), 'H')).toBe(25)
	})

	it('agrees with qrcode-generator for every level', () => {
		for (const level of ['L', 'M', 'Q', 'H'] as const) {
			for (const length of [1, 50, 300, 1000]) {
				const data = 'x'.repeat(length)
				const qr = qrcode(0, level)
				qr.addData(data, 'Byte')
				qr.make()
				expect(getModuleCount(data, level)).toBe(qr.getModuleCount())
			}
		}
	})

	it('returns null when the data cannot fit in a version 40 code', () => {
		expect(getModuleCount('a'.repeat(1273), 'H')).toBe(177)
		expect(getModuleCount('a'.repeat(1274), 'H')).toBeNull()
		expect(getModuleCount('a'.repeat(2953), 'L')).toBe(177)
		expect(getModuleCount('a'.repeat(2954), 'L')).toBeNull()
	})
})

describe('getLargestModuleCount', () => {
	it('returns the biggest code among the values, or null for none', () => {
		expect(getLargestModuleCount(['a', 'x'.repeat(200), 'b'], 'Q')).toBe(
			getModuleCount('x'.repeat(200), 'Q'),
		)
		expect(getLargestModuleCount([], 'Q')).toBeNull()
	})
})
