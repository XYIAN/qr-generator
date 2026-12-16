import { SETTINGS_SCHEMA_VERSION, type QRSettings } from '@/types/qrTypes'

export const DEFAULT_QR_SETTINGS: QRSettings = {
	schemaVersion: SETTINGS_SCHEMA_VERSION,
	content: {
		url: 'https://example.com',
	},
	style: {
		foregroundColor: '#000000',
		backgroundColor: '#ffffff',
		transparentBackground: false,
		useGradient: false,
		gradientColor: '#1d4ed8',
		gradientRotation: 45,
		dotType: 'square',
		cornerSquareType: 'square',
		cornerDotType: 'square',
		logoSrc: null,
		logoSize: 0.3,
		logoPadding: 6,
		hideDotsBehindLogo: true,
		autoMatchLogoColor: false,
	},
	output: {
		size: 1024,
		quietZone: 4,
		format: 'png',
		fileName: '',
	},
}
