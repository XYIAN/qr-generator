import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type { QRSettings } from '@/types/qrTypes'
import { buildQrOptions } from './buildQrOptions'

const withLogo: QRSettings = {
	...DEFAULT_QR_SETTINGS,
	style: {
		...DEFAULT_QR_SETTINGS.style,
		useLogo: true,
		logoSrc: '/logos/ring-mark.svg',
	},
}

describe('buildQrOptions', () => {
	it('maps data, colours and size', () => {
		const options = buildQrOptions({
			settings: DEFAULT_QR_SETTINGS,
			data: 'https://example.com',
		})
		expect(options).toMatchObject({
			width: 320,
			height: 320,
			margin: 12,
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

	it('ignores a logo source while the logo is switched off', () => {
		const options = buildQrOptions({
			settings: { ...withLogo, style: { ...withLogo.style, useLogo: false } },
			data: 'x',
		})
		expect(options.image).toBeUndefined()
		expect(options.qrOptions?.errorCorrectionLevel).toBe('Q')
	})

	it('scales pixel margins with the requested size', () => {
		const options = buildQrOptions({
			settings: withLogo,
			data: 'x',
			size: 640,
		})
		expect(options.width).toBe(640)
		expect(options.margin).toBe(24)
		expect(options.imageOptions?.margin).toBe(12)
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
