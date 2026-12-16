import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type { QRSettings } from '@/types/qrTypes'
import { buildQrOptions, getErrorCorrectionLevel } from './buildQrOptions'
import { getModuleCount } from './qrMatrix'
import { quietZoneToPixels } from './quietZone'

const withLogo: QRSettings = {
	...DEFAULT_QR_SETTINGS,
	style: {
		...DEFAULT_QR_SETTINGS.style,
		logoSrc: '/logos/ring-mark.svg',
	},
}

describe('buildQrOptions', () => {
	it('maps data, colours and size', () => {
		const options = buildQrOptions({
			settings: DEFAULT_QR_SETTINGS,
			data: 'https://example.com',
		})
		const modules = getModuleCount('https://example.com', 'Q') as number
		expect(options).toMatchObject({
			width: 1024,
			height: 1024,
			margin: quietZoneToPixels(4, 1024, modules),
			data: 'https://example.com',
			dotsOptions: { color: '#000000' },
			backgroundOptions: { color: '#ffffff' },
		})
		expect(options.image).toBeUndefined()
	})

	it('uses error correction Q without a logo and H with one', () => {
		expect(
			buildQrOptions({ settings: DEFAULT_QR_SETTINGS, data: 'x' }).qrOptions,
		).toEqual({ errorCorrectionLevel: 'Q' })
		const options = buildQrOptions({ settings: withLogo, data: 'x' })
		expect(options.qrOptions).toEqual({ errorCorrectionLevel: 'H' })
		expect(options.image).toBe('/logos/ring-mark.svg')
	})

	it('passes logo size, padding and dot clearing to the library', () => {
		const options = buildQrOptions({
			settings: {
				...withLogo,
				style: {
					...withLogo.style,
					logoSize: 0.25,
					logoPadding: 10,
					hideDotsBehindLogo: false,
				},
			},
			data: 'x',
			size: 640,
		})
		expect(options.imageOptions).toMatchObject({
			imageSize: 0.25,
			margin: 20,
			hideBackgroundDots: false,
		})
	})

	it('clamps a logo size that would stop the code scanning', () => {
		const options = buildQrOptions({
			settings: { ...withLogo, style: { ...withLogo.style, logoSize: 0.9 } },
			data: 'x',
		})
		expect(options.imageOptions?.imageSize).toBe(0.4)
	})

	it('keeps the quiet zone the same number of modules at any size', () => {
		const small = buildQrOptions({ settings: withLogo, data: 'x', size: 320 })
		const large = buildQrOptions({ settings: withLogo, data: 'x', size: 640 })
		expect(large.width).toBe(640)
		expect(Math.abs((large.margin as number) - 2 * (small.margin as number)))
			.toBeLessThanOrEqual(1)
		expect(large.imageOptions?.margin).toBe(12)
	})

	it('encodes non-ASCII text as UTF-8 bytes', () => {
		const options = buildQrOptions({
			settings: DEFAULT_QR_SETTINGS,
			data: 'https://example.com/café',
		})
		expect(options.data).toBe('https://example.com/caf\u00c3\u00a9')
	})

	it('reports the error correction level it uses', () => {
		expect(getErrorCorrectionLevel(DEFAULT_QR_SETTINGS)).toBe('Q')
		expect(getErrorCorrectionLevel(withLogo)).toBe('H')
	})

	it('lets a sampled logo colour override the foreground', () => {
		const options = buildQrOptions({
			settings: DEFAULT_QR_SETTINGS,
			data: 'x',
			foregroundColor: '#336699',
		})
		expect(options.dotsOptions?.color).toBe('#336699')
	})
})
