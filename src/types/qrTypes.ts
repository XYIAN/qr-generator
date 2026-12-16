import type { FileExtension } from 'qr-code-styling'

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
	useLogo: boolean
	logoSrc: string | null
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
