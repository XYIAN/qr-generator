import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type {
	ContentSettings,
	OutputSettings,
	QRSettings,
	StyleSettings,
} from '@/types/qrTypes'
import { isValidHttpUrl } from '@/utils/urlUtils'

export interface StudioState {
	settings: QRSettings
	/** The last content that was valid, so the preview never shows an error. */
	previewData: string
}

export type StudioAction =
	| { type: 'updateContent', payload: Partial<ContentSettings> }
	| { type: 'updateStyle', payload: Partial<StyleSettings> }
	| { type: 'updateOutput', payload: Partial<OutputSettings> }
	| { type: 'resetColors' }
	| { type: 'replaceSettings', payload: QRSettings }

export function getEncodedData (content: ContentSettings): string | null {
	return isValidHttpUrl(content.url) ? content.url.trim() : null
}

export function createInitialState (
	settings: QRSettings = DEFAULT_QR_SETTINGS,
): StudioState {
	return {
		settings,
		previewData:
			getEncodedData(settings.content) ??
			(getEncodedData(DEFAULT_QR_SETTINGS.content) as string),
	}
}

function withSettings (state: StudioState, settings: QRSettings): StudioState {
	return {
		settings,
		previewData: getEncodedData(settings.content) ?? state.previewData,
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
		case 'resetColors':
			return withSettings(state, {
				...settings,
				style: {
					...settings.style,
					foregroundColor: DEFAULT_QR_SETTINGS.style.foregroundColor,
					backgroundColor: DEFAULT_QR_SETTINGS.style.backgroundColor,
				},
			})
		case 'replaceSettings':
			return withSettings(state, action.payload)
		default:
			return state
	}
}
