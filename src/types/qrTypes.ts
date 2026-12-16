import type {
	CornerDotType,
	CornerSquareType,
	DotType,
	FileExtension,
} from 'qr-code-styling'

export interface LogoOption {
	label: string
	value: string
}

/** What the code encodes. */
export interface ContentSettings {
	url: string
}

/** How the code looks. */
export interface StyleSettings {
	foregroundColor: string
	backgroundColor: string
	/** Draw no background (PNG, WebP and SVG; JPEG has no transparency). */
	transparentBackground: boolean
	/** Blend the dots from foregroundColor into gradientColor. */
	useGradient: boolean
	gradientColor: string
	/** Gradient angle in degrees, 0 = left to right. */
	gradientRotation: number
	dotType: DotType
	cornerSquareType: CornerSquareType
	cornerDotType: CornerDotType
	/** Image drawn in the middle of the code; null for no logo. */
	logoSrc: string | null
	/** Logo size as a fraction of the code (0.1 to 0.4). */
	logoSize: number
	/** Blank space around the logo, in pixels at a 320 px code. */
	logoPadding: number
	/** Remove the dots behind the logo instead of drawing over them. */
	hideDotsBehindLogo: boolean
	autoMatchLogoColor: boolean
}

/** What gets exported. */
export interface OutputSettings {
	/** Edge length of the exported image, in pixels. */
	size: number
	/** Quiet zone around the code, in modules (4 is the standard minimum). */
	quietZone: number
	format: FileExtension
	/** File name without extension; empty means "name it after the content". */
	fileName: string
}

export const SETTINGS_SCHEMA_VERSION = 1

export interface QRSettings {
	schemaVersion: typeof SETTINGS_SCHEMA_VERSION
	content: ContentSettings
	style: StyleSettings
	output: OutputSettings
}
