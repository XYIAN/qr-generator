import type { ErrorCorrectionLevel, Gradient, Options } from 'qr-code-styling'
import { clampLogoSize } from '@/utils/logoUtils'
import type { OutputSettings, QRSettings, StyleSettings } from '@/types/qrTypes'
import { getModuleCount, toQrByteString } from './qrMatrix'
import { quietZoneToPixels, shouldRoundModules } from './quietZone'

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

/** JPEG cannot store transparency, so it always gets the background colour. */
export function isBackgroundTransparent (
	style: StyleSettings,
	format: OutputSettings['format'],
): boolean {
	return style.transparentBackground && format !== 'jpeg'
}

function buildGradient (
	from: string,
	to: string,
	rotationDegrees: number,
): Gradient {
	return {
		type: 'linear',
		rotation: (rotationDegrees * Math.PI) / 180,
		colorStops: [
			{ offset: 0, color: from },
			{ offset: 1, color: to },
		],
	}
}

/**
 * The dot colour every render should use: the colour taken from the logo
 * when "match logo colour" is on and one was found, else undefined (so the
 * stored foreground is used). Preview, download, ZIP and thumbnails share it.
 */
export function getMatchedForeground (
	style: Pick<QRSettings['style'], 'autoMatchLogoColor'>,
	detectedColor: string | null,
): string | undefined {
	return style.autoMatchLogoColor && detectedColor ? detectedColor : undefined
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
	const dotColor = foregroundColor ?? style.foregroundColor
	const paint = style.useGradient
		? {
			color: dotColor,
			gradient: buildGradient(
				dotColor,
				style.gradientColor,
				style.gradientRotation,
			),
		}
		: { color: dotColor, gradient: undefined }

	const margin = quietZoneToPixels(output.quietZone, size, moduleCount)
	const roundSize = shouldRoundModules(size, margin, moduleCount)

	return {
		width: size,
		height: size,
		margin,
		data: encoded,
		image: hasLogo(settings) ? (style.logoSrc as string) : undefined,
		dotsOptions: { ...paint, type: style.dotType, roundSize },
		cornersSquareOptions: { ...paint, type: style.cornerSquareType },
		cornersDotOptions: { ...paint, type: style.cornerDotType },
		backgroundOptions: {
			color: isBackgroundTransparent(style, output.format)
				? 'transparent'
				: style.backgroundColor,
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
