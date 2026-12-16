import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { PLAIN_LOOK, applyLook } from '@/constants/stylePresets'
import type { ErrorCorrectionLevel } from 'qr-code-styling'
import type {
	ContentSettings,
	OutputSettings,
	QRSettings,
	StyleSettings,
} from '@/types/qrTypes'
import { fitsInQrCode } from '@/qr/capacity'
import { encodeContent } from '@/utils/encoders'

export interface StudioState {
	settings: QRSettings
	/** The last content that was valid, so the preview never shows an error. */
	previewData: string
}

export type StudioAction =
	| { type: 'updateContent', payload: Partial<ContentSettings> }
	| { type: 'updateStyle', payload: Partial<StyleSettings> }
	| { type: 'updateOutput', payload: Partial<OutputSettings> }
	/** Back to plain black on white; the logo stays. */
	| { type: 'resetStyle' }
	| { type: 'replaceSettings', payload: QRSettings }
	/** A shared link's style and output; the content stays as it is. */
	| { type: 'applyShared', payload: Pick<QRSettings, 'style' | 'output'> }

/**
 * The string to encode, or null when the form is incomplete or the result
 * would not fit in a code at this error correction level.
 */
export function getEncodedData (
	content: ContentSettings,
	errorCorrectionLevel: ErrorCorrectionLevel = 'H',
): string | null {
	const result = encodeContent(content)
	if (!result.ok || !fitsInQrCode(result.data, errorCorrectionLevel)) {
		return null
	}

	return result.data
}

function getLevel (settings: QRSettings): ErrorCorrectionLevel {
	return settings.style.logoSrc ? 'H' : 'Q'
}

export function createInitialState (
	settings: QRSettings = DEFAULT_QR_SETTINGS,
): StudioState {
	return {
		settings,
		previewData:
			getEncodedData(settings.content, getLevel(settings)) ??
			(getEncodedData(DEFAULT_QR_SETTINGS.content) as string),
	}
}

function withSettings (state: StudioState, settings: QRSettings): StudioState {
	return {
		settings,
		previewData:
			getEncodedData(settings.content, getLevel(settings)) ?? state.previewData,
	}
}

export function studioReducer (
	state: StudioState,
	action: StudioAction,
): StudioState {
	const { settings } = state

	switch (action.type) {
		case 'updateContent':
			return withSettings(state, {
				...settings,
				content: { ...settings.content, ...action.payload },
			})
		case 'updateStyle':
			return withSettings(state, {
				...settings,
				style: { ...settings.style, ...action.payload },
			})
		case 'updateOutput':
			return withSettings(state, {
				...settings,
				output: { ...settings.output, ...action.payload },
			})
		case 'resetStyle':
			return withSettings(state, {
				...settings,
				style: applyLook(settings.style, PLAIN_LOOK),
			})
		case 'replaceSettings':
			return withSettings(state, action.payload)
		case 'applyShared':
			return withSettings(state, {
				...settings,
				style: action.payload.style,
				output: action.payload.output,
			})
		default:
			return state
	}
}
