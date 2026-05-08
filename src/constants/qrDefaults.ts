import type { QRSettings } from '@/types/qrTypes'

export const DEFAULT_QR_SETTINGS: QRSettings = {
	url: 'https://xyian.com',
	width: 320,
	height: 320,
	margin: 12,
	foregroundColor: '#000000',
	backgroundColor: '#ffffff',
	useLogo: false,
	logoSrc: null,
	autoMatchLogoColor: false,
}
