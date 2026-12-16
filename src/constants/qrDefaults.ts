import { SETTINGS_SCHEMA_VERSION, type QRSettings } from '@/types/qrTypes'

export const DEFAULT_QR_SETTINGS: QRSettings = {
	schemaVersion: SETTINGS_SCHEMA_VERSION,
	content: {
		url: 'https://example.com',
	},
	style: {
		foregroundColor: '#000000',
		backgroundColor: '#ffffff',
		useLogo: false,
		logoSrc: null,
		autoMatchLogoColor: false,
	},
	output: {
		size: 1024,
		quietZone: 4,
		format: 'png',
		fileName: '',
	},
}
