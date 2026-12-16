import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { getScanWarnings } from '@/utils/colorUtils'
import { PLAIN_LOOK, STYLE_PRESETS, applyLook } from './stylePresets'

describe('STYLE_PRESETS', () => {
	it('have unique ids and labels', () => {
		expect(new Set(STYLE_PRESETS.map((preset) => preset.id)).size).toBe(
			STYLE_PRESETS.length,
		)
		expect(new Set(STYLE_PRESETS.map((preset) => preset.label)).size).toBe(
			STYLE_PRESETS.length,
		)
	})

	it('all scan: no preset triggers a warning', () => {
		for (const { look } of STYLE_PRESETS) {
			const dotColors = look.useGradient
				? [look.foregroundColor, look.gradientColor]
				: [look.foregroundColor]
			expect(
				getScanWarnings({
					dotColors,
					backgroundColor: look.backgroundColor,
					isTransparent: look.transparentBackground,
				}),
			).toEqual([])
		}
	})

	it('start with the plain look, which matches the defaults', () => {
		expect(STYLE_PRESETS[0].look).toBe(PLAIN_LOOK)
		expect(applyLook(DEFAULT_QR_SETTINGS.style, PLAIN_LOOK)).toEqual(
			DEFAULT_QR_SETTINGS.style,
		)
	})
})

describe('applyLook', () => {
	it('replaces the look and keeps the logo settings', () => {
		const style = {
			...DEFAULT_QR_SETTINGS.style,
			logoSrc: '/logos/ring-mark.svg',
			logoSize: 0.2,
			autoMatchLogoColor: true,
		}
		const ocean = STYLE_PRESETS.find((preset) => preset.id === 'ocean')
		const next = applyLook(style, ocean!.look)
		expect(next.useGradient).toBe(true)
		expect(next.dotType).toBe('classy-rounded')
		expect(next.logoSrc).toBe('/logos/ring-mark.svg')
		expect(next.logoSize).toBe(0.2)
		expect(next.autoMatchLogoColor).toBe(true)
	})
})
