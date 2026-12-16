import type { Options } from 'qr-code-styling'
import type { QRSettings } from '@/types/qrTypes'

export interface BuildQrOptionsInput {
	settings: QRSettings
	/** The string to encode. */
	data: string
	/** Edge length in pixels. Defaults to the export size. */
	size?: number
	/** Overrides the foreground, e.g. with a colour sampled from the logo. */
	foregroundColor?: string
}

/**
 * Maps studio settings to qr-code-styling options. Pure, so the preview, the
 * single download and batch export all draw the same code.
 */
export function buildQrOptions ({
	settings,
	data,
	size = settings.output.size,
	foregroundColor,
}: BuildQrOptionsInput): Options {
	const { style, output } = settings
	const image = style.useLogo && style.logoSrc ? style.logoSrc : undefined
	const scale = size / settings.output.size

	return {
		width: size,
		height: size,
		margin: Math.round(output.margin * scale),
		data,
		image,
		dotsOptions: {
			color: foregroundColor ?? style.foregroundColor,
		},
		backgroundOptions: {
			color: style.backgroundColor,
		},
		imageOptions: {
			crossOrigin: 'anonymous',
			margin: Math.round(6 * scale),
		},
		qrOptions: {
			errorCorrectionLevel: image ? 'H' : 'Q',
		},
	}
}
