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

import type { ContactFields } from '@/utils/encoders/contact'
import type { EmailFields } from '@/utils/encoders/email'
import type { SmsFields } from '@/utils/encoders/phone'
import type { WifiFields } from '@/utils/encoders/wifi'

export const CONTENT_TYPES = [
	'url',
	'text',
	'wifi',
	'email',
	'phone',
	'sms',
	'contact',
] as const

export type ContentType = (typeof CONTENT_TYPES)[number]

/**
 * What the code encodes. Every type keeps its own fields, so switching type
 * and back does not lose what was typed.
 */
export interface ContentSettings {
	type: ContentType
	url: string
	text: string
	wifi: WifiFields
	email: EmailFields
	phone: string
	sms: SmsFields
	contact: ContactFields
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
