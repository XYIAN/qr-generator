import type { ErrorCorrectionLevel, Options } from 'qr-code-styling'
import type { QRSettings } from '@/types/qrTypes'
import { getModuleCount, toQrByteString } from './qrMatrix'
import { quietZoneToPixels } from './quietZone'
import { clampLogoSize } from '@/utils/logoUtils'

/** logoPadding is stored in pixels at this code size and scaled from there. */
const LOGO_PADDING_REFERENCE = 320

export interface BuildQrOptionsInput {
	settings: QRSettings
	/** The text to encode. */
	data: string
	/** Edge length in pixels. Defaults to the export size. */
	size?: number
	/** Overrides the foreground, e.g. with a colour sampled from the logo. */
	foregroundColor?: string
}

export function hasLogo (settings: QRSettings): boolean {
	return Boolean(settings.style.logoSrc)
}

export function getErrorCorrectionLevel (
	settings: QRSettings,
): ErrorCorrectionLevel {
	return hasLogo(settings) ? 'H' : 'Q'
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
	const errorCorrectionLevel = getErrorCorrectionLevel(settings)
	const encoded = toQrByteString(data)
	const moduleCount = getModuleCount(encoded, errorCorrectionLevel) ?? 177

	return {
		width: size,
		height: size,
		margin: quietZoneToPixels(output.quietZone, size, moduleCount),
		data: encoded,
		image: hasLogo(settings) ? (style.logoSrc as string) : undefined,
		dotsOptions: {
			color: foregroundColor ?? style.foregroundColor,
		},
		backgroundOptions: {
			color: style.backgroundColor,
		},
		imageOptions: {
			crossOrigin: 'anonymous',
			imageSize: clampLogoSize(style.logoSize),
			margin: Math.round((style.logoPadding * size) / LOGO_PADDING_REFERENCE),
			hideBackgroundDots: style.hideDotsBehindLogo,
		},
		qrOptions: {
			errorCorrectionLevel,
		},
	}
}
