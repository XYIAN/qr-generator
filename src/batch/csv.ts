/**
 * Parses CSV text (RFC 4180): commas, double-quoted fields with "" for a
 * quote, and line breaks (LF or CRLF) inside quotes. Blank lines are skipped.
 */
export function parseCsv (text: string): string[][] {
	const rows: string[][] = []
	let row: string[] = []
	let field = ''
	let inQuotes = false
	let index = 0
	const source = text.replace(/^﻿/, '')

	const endRow = () => {
		row.push(field)
		if (row.length > 1 || row[0] !== '') {
			rows.push(row)
		}

		row = []
		field = ''
	}

	while (index < source.length) {
		const char = source[index]

		if (inQuotes) {
			if (char === '"' && source[index + 1] === '"') {
				field += '"'
				index += 2
				continue
			}

			if (char === '"') {
				inQuotes = false
			} else {
				field += char
			}

			index += 1
			continue
		}

		if (char === '"' && field === '') {
			inQuotes = true
		} else if (char === ',') {
			row.push(field)
			field = ''
		} else if (char === '\r' && source[index + 1] === '\n') {
			endRow()
			index += 1
		} else if (char === '\n' || char === '\r') {
			endRow()
		} else {
			field += char
		}

		index += 1
	}

	if (field !== '' || row.length > 0) {
		endRow()
	}

	return rows
}
