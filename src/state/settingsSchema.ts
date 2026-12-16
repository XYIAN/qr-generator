import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import {
	CORNER_DOT_TYPES,
	CORNER_SQUARE_TYPES,
	DOT_TYPES,
} from '@/constants/stylePresets'
import { MAX_QUIET_ZONE } from '@/qr/quietZone'
import { MAX_EXPORT_SIZE, MIN_EXPORT_SIZE } from '@/utils/exportUtils'
import { MAX_LOGO_PADDING, clampLogoSize } from '@/utils/logoUtils'
import {
	CONTENT_TYPES,
	SETTINGS_SCHEMA_VERSION,
	type ContentSettings,
	type OutputSettings,
	type QRSettings,
	type StyleSettings,
} from '@/types/qrTypes'

type UnknownRecord = Record<string, unknown>

const HEX_COLOR = /^#[0-9a-f]{6}$/i
const FORMATS: readonly OutputSettings['format'][] = ['png', 'svg', 'jpeg', 'webp']

function isRecord (value: unknown): value is UnknownRecord {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function pickString (value: unknown, fallback: string): string {
	return typeof value === 'string' ? value : fallback
}

function pickColor (value: unknown, fallback: string): string {
	return typeof value === 'string' && HEX_COLOR.test(value) ? value : fallback
}

function pickBoolean (value: unknown, fallback: boolean): boolean {
	return typeof value === 'boolean' ? value : fallback
}

function pickNumber (
	value: unknown,
	fallback: number,
	min: number,
	max: number,
): number {
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		return fallback
	}

	return Math.min(max, Math.max(min, Math.round(value)))
}

function pickOneOf<T extends string> (
	value: unknown,
	options: readonly T[],
	fallback: T,
): T {
	return options.includes(value as T) ? (value as T) : fallback
}

/** Reads the string fields of `defaults` from `raw`, keeping defaults for the rest. */
function readStrings<T extends object> (raw: unknown, defaults: T): T {
	const record = isRecord(raw) ? raw : {}
	const result = { ...defaults } as Record<string, unknown>
	for (const [key, fallback] of Object.entries(defaults)) {
		if (typeof fallback === 'string') {
			result[key] = pickString(record[key], fallback)
		}
	}

	return result as T
}

function readContent (raw: UnknownRecord): ContentSettings {
	const defaults = DEFAULT_QR_SETTINGS.content
	const wifi = isRecord(raw.wifi) ? raw.wifi : {}
	return {
		type: pickOneOf(raw.type, CONTENT_TYPES, defaults.type),
		url: pickString(raw.url, defaults.url),
		text: pickString(raw.text, defaults.text),
		wifi: {
			...readStrings(wifi, defaults.wifi),
			security: pickOneOf(
				wifi.security,
				['WPA', 'WEP', 'nopass'] as const,
				defaults.wifi.security,
			),
			hidden: pickBoolean(wifi.hidden, defaults.wifi.hidden),
		},
		email: readStrings(raw.email, defaults.email),
		phone: pickString(raw.phone, defaults.phone),
		sms: readStrings(raw.sms, defaults.sms),
		contact: readStrings(raw.contact, defaults.contact),
	}
}

function readStyle (raw: UnknownRecord): StyleSettings {
	const defaults = DEFAULT_QR_SETTINGS.style
	// Version 0 had a separate useLogo switch; a logo that was switched off is
	// treated as no logo.
	const isLogoOff = raw.useLogo === false
	const logoSrc =
		typeof raw.logoSrc === 'string' && raw.logoSrc && !isLogoOff
			? raw.logoSrc
			: null
	return {
		foregroundColor: pickColor(raw.foregroundColor, defaults.foregroundColor),
		backgroundColor: pickColor(raw.backgroundColor, defaults.backgroundColor),
		transparentBackground: pickBoolean(
			raw.transparentBackground,
			defaults.transparentBackground,
		),
		useGradient: pickBoolean(raw.useGradient, defaults.useGradient),
		gradientColor: pickColor(raw.gradientColor, defaults.gradientColor),
		gradientRotation: pickNumber(
			raw.gradientRotation,
			defaults.gradientRotation,
			0,
			360,
		),
		dotType: pickOneOf(
			raw.dotType,
			DOT_TYPES.map((option) => option.value),
			defaults.dotType,
		),
		cornerSquareType: pickOneOf(
			raw.cornerSquareType,
			CORNER_SQUARE_TYPES.map((option) => option.value),
			defaults.cornerSquareType,
		),
		cornerDotType: pickOneOf(
			raw.cornerDotType,
			CORNER_DOT_TYPES.map((option) => option.value),
			defaults.cornerDotType,
		),
		logoSrc,
		logoSize:
			typeof raw.logoSize === 'number'
				? clampLogoSize(raw.logoSize)
				: defaults.logoSize,
		logoPadding: pickNumber(raw.logoPadding, defaults.logoPadding, 0, MAX_LOGO_PADDING),
		hideDotsBehindLogo: pickBoolean(
			raw.hideDotsBehindLogo,
			defaults.hideDotsBehindLogo,
		),
		autoMatchLogoColor: pickBoolean(
			raw.autoMatchLogoColor,
			defaults.autoMatchLogoColor,
		),
	}
}

function readOutput (raw: UnknownRecord): OutputSettings {
	const defaults = DEFAULT_QR_SETTINGS.output
	return {
		size: pickNumber(raw.size, defaults.size, MIN_EXPORT_SIZE, MAX_EXPORT_SIZE),
		quietZone: pickNumber(raw.quietZone, defaults.quietZone, 0, MAX_QUIET_ZONE),
		format: pickOneOf(raw.format, FORMATS, defaults.format),
		fileName: pickString(raw.fileName, defaults.fileName),
	}
}

/**
 * Turns anything (a saved preset, a share link, an old flat settings object)
 * into valid current settings. Unknown fields are dropped, missing or invalid
 * ones fall back to the defaults, so a bad entry can never break the page.
 */
export function migrateSettings (input: unknown): QRSettings {
	if (!isRecord(input)) {
		return structuredClone(DEFAULT_QR_SETTINGS)
	}

	// Version 0 was one flat object: { url, width, height, margin, colours, logo }.
	// Its 320 px size and pixel margin are dropped in favour of today's defaults.
	const isFlat = input.schemaVersion === undefined &&
		!('content' in input) && !('style' in input) && !('output' in input)
	if (isFlat) {
		return {
			schemaVersion: SETTINGS_SCHEMA_VERSION,
			content: readContent(input),
			style: readStyle(input),
			output: structuredClone(DEFAULT_QR_SETTINGS.output),
		}
	}

	return {
		schemaVersion: SETTINGS_SCHEMA_VERSION,
		content: readContent(isRecord(input.content) ? input.content : {}),
		style: readStyle(isRecord(input.style) ? input.style : {}),
		output: readOutput(isRecord(input.output) ? input.output : {}),
	}
}
