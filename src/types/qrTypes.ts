export interface LogoOption {
	label: string
	value: string
}

export interface QRSettings {
	url: string
	width: number
	height: number
	margin: number
	foregroundColor: string
	backgroundColor: string
	useLogo: boolean
	logoSrc: string | null
	autoMatchLogoColor: boolean
}
