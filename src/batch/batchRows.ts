import type { ErrorCorrectionLevel, FileExtension } from 'qr-code-styling'
import { fitsInQrCode } from '@/qr/capacity'
import { encodeText } from '@/utils/encoders/text'
import { encodeUrl } from '@/utils/encoders/url'
import {
	FILE_EXTENSIONS,
	MAX_FILE_BASE_LENGTH,
	sanitizeFileBase,
} from '@/utils/exportUtils'
import { getDownloadFileName } from '@/utils/fileUtils'
import { parseCsv } from './csv'

/** The proposal's suggested cap: keeps a browser-built ZIP comfortable. */
export const MAX_BATCH_ROWS = 500

export type BatchInputFormat = 'list' | 'csv'
export type BatchValueKind = 'url' | 'text'

export interface BatchRow {
	/** 1-based line or record number in the input, for error messages. */
	line: number
	value: string
	/** The string to encode; null when the row is invalid. */
	data: string | null
	/** File name without extension, unique within the batch. */
	fileBase: string
	error: string | null
}

export interface BatchParseResult {
	rows: BatchRow[]
	/** Rows dropped because they were past MAX_BATCH_ROWS. */
	droppedCount: number
}

interface RawRow {
	line: number
	value: string
	fileName: string
}

function readList (text: string): RawRow[] {
	return text
		.split(/\r\n|\r|\n/)
		.map((value, index) => ({ line: index + 1, value: value.trim(), fileName: '' }))
		.filter((row) => row.value !== '')
}

/**
 * A header row naming a `value` column (and optionally `filename`) picks the
 * columns; without one, the first column is the value and the second, if any,
 * the file name.
 */
function readCsv (text: string): RawRow[] {
	const records = parseCsv(text)
	if (records.length === 0) {
		return []
	}

	const header = records[0].map((cell) => cell.trim().toLowerCase())
	const valueIndex = header.indexOf('value')
	const hasHeader = valueIndex !== -1
	const fileNameIndex = hasHeader
		? header.findIndex((cell) => cell === 'filename' || cell === 'file name')
		: 1
	const body = hasHeader ? records.slice(1) : records
	const offset = hasHeader ? 2 : 1

	return body
		.map((record, index) => ({
			line: index + offset,
			value: (record[hasHeader ? valueIndex : 0] ?? '').trim(),
			fileName: fileNameIndex >= 0 ? (record[fileNameIndex] ?? '').trim() : '',
		}))
		.filter((row) => row.value !== '')
}

function suggestFileBase (value: string, kind: BatchValueKind, line: number): string {
	if (kind === 'url') {
		const fromHost = getDownloadFileName(value).replace(/\.png$/, '')
		if (fromHost !== 'qr-code') {
			return fromHost
		}
	}

	return sanitizeFileBase(value.slice(0, 40)) || `qr-${line}`
}

function withCounter (base: string, counter: number): string {
	const suffix = `-${counter}`
	return `${base.slice(0, MAX_FILE_BASE_LENGTH - suffix.length)}${suffix}`
}

/**
 * Appends -2, -3, ... to repeated names (case-insensitively), cutting the
 * name first if needed so the result still fits the length limit.
 */
export function makeUniqueFileBases (bases: string[]): string[] {
	const used = new Set<string>()
	return bases.map((base) => {
		let candidate = base
		let counter = 2
		while (used.has(candidate.toLowerCase())) {
			candidate = withCounter(base, counter)
			counter += 1
		}

		used.add(candidate.toLowerCase())
		return candidate
	})
}

/**
 * The file names inside a batch ZIP: one per base, each unique once the
 * extension is added, so no file overwrites another.
 */
export function makeUniqueFileNames (bases: string[], format: FileExtension): string[] {
	const extension = FILE_EXTENSIONS[format]
	const used = new Set<string>()
	return bases.map((rawBase) => {
		const base = sanitizeFileBase(rawBase) || 'qr-code'
		let candidate = base
		let counter = 2
		while (used.has(`${candidate}.${extension}`.toLowerCase())) {
			candidate = withCounter(base, counter)
			counter += 1
		}

		const name = `${candidate}.${extension}`
		used.add(name.toLowerCase())
		return name
	})
}

export function parseBatchInput (
	text: string,
	format: BatchInputFormat,
	kind: BatchValueKind,
	errorCorrectionLevel: ErrorCorrectionLevel,
): BatchParseResult {
	const raw = format === 'csv' ? readCsv(text) : readList(text)
	const kept = raw.slice(0, MAX_BATCH_ROWS)
	const bases = makeUniqueFileBases(
		kept.map(
			(row) => sanitizeFileBase(row.fileName) || suggestFileBase(row.value, kind, row.line),
		),
	)

	const rows = kept.map((row, index): BatchRow => {
		const result = kind === 'url' ? encodeUrl(row.value) : encodeText(row.value)
		let error = result.ok ? null : result.error
		if (result.ok && !fitsInQrCode(result.data, errorCorrectionLevel)) {
			error = 'Too long for a QR code.'
		}

		return {
			line: row.line,
			value: row.value,
			data: error === null && result.ok ? result.data : null,
			fileBase: bases[index],
			error,
		}
	})

	return { rows, droppedCount: raw.length - kept.length }
}
