import { describe, expect, it } from 'vitest'
import {
	MAX_BATCH_ROWS,
	makeUniqueFileBases,
	makeUniqueFileNames,
	parseBatchInput,
} from './batchRows'

describe('makeUniqueFileBases', () => {
	it('numbers repeats from 2, ignoring case', () => {
		expect(makeUniqueFileBases(['a', 'b', 'A', 'a', 'a-2'])).toEqual([
			'a',
			'b',
			'A-2',
			'a-3',
			'a-2-2',
		])
	})
})

describe('parseBatchInput: lists', () => {
	it('takes one trimmed value per non-blank line, numbering lines as typed', () => {
		const { rows } = parseBatchInput(
			' https://example.com/a \n\nhttps://example.org\n',
			'list',
			'url',
			'Q',
		)
		expect(rows.map((row) => [row.line, row.value, row.data])).toEqual([
			[1, 'https://example.com/a', 'https://example.com/a'],
			[3, 'https://example.org', 'https://example.org'],
		])
	})

	it('names URL rows after their host and de-duplicates', () => {
		const { rows } = parseBatchInput(
			'https://example.com/a\nhttps://example.com/b\nhttps://shop.example.com',
			'list',
			'url',
			'Q',
		)
		expect(rows.map((row) => row.fileBase)).toEqual(['example-qr', 'example-qr-2', 'shop-qr'])
	})

	it('marks invalid URL rows with the reason and no data', () => {
		const { rows } = parseBatchInput('example.com', 'list', 'url', 'Q')
		expect(rows[0].data).toBeNull()
		expect(rows[0].error).toMatch(/http:\/\/ or https:\/\//)
	})

	it('accepts any text in text mode and names rows after the text', () => {
		const { rows } = parseBatchInput('Table 1\nTable 2', 'list', 'text', 'Q')
		expect(rows.map((row) => [row.data, row.fileBase])).toEqual([
			['Table 1', 'Table-1'],
			['Table 2', 'Table-2'],
		])
	})

	it('rejects rows too long for a code at the given level', () => {
		const { rows } = parseBatchInput('x'.repeat(1400), 'list', 'text', 'H')
		expect(rows[0].error).toBe('Too long for a QR code.')
	})

	it(`keeps the first ${MAX_BATCH_ROWS} rows and counts the rest`, () => {
		const text = Array.from({ length: 503 }, (_, i) => `row ${i}`).join('\n')
		const result = parseBatchInput(text, 'list', 'text', 'Q')
		expect(result.rows).toHaveLength(MAX_BATCH_ROWS)
		expect(result.droppedCount).toBe(3)
	})
})

describe('parseBatchInput: CSV', () => {
	it('uses value and filename columns named in a header, in any order', () => {
		const { rows } = parseBatchInput(
			'Filename,Notes,Value\ntable-1,"by the door, left",https://example.com/1\n,,https://example.com/2',
			'csv',
			'url',
			'Q',
		)
		expect(rows.map((row) => [row.line, row.value, row.fileBase])).toEqual([
			[2, 'https://example.com/1', 'table-1'],
			[3, 'https://example.com/2', 'example-qr'],
		])
	})

	it('without a header, reads value then file name', () => {
		const { rows } = parseBatchInput(
			'https://example.com/1,first\nhttps://example.com/2',
			'csv',
			'url',
			'Q',
		)
		expect(rows.map((row) => row.fileBase)).toEqual(['first', 'example-qr'])
	})

	it('sanitises file names from the CSV', () => {
		const { rows } = parseBatchInput('value,filename\nhi,../a/b.png', 'csv', 'text', 'Q')
		expect(rows[0].fileBase).toBe('a-b')
	})

	it('skips rows with an empty value', () => {
		const { rows } = parseBatchInput('value,filename\n,orphan\nhi,x', 'csv', 'text', 'Q')
		expect(rows.map((row) => row.value)).toEqual(['hi'])
	})
})

describe('makeUniqueFileBases: long names', () => {
	it('cuts a long name before adding the counter, so it stays unique and short', () => {
		const long = 'a'.repeat(100)
		const [first, second] = makeUniqueFileBases([long, long])
		expect(first).toBe(long)
		expect(second).toBe(`${'a'.repeat(98)}-2`)
		expect(second.length).toBe(100)
	})
})

describe('makeUniqueFileNames', () => {
	it('makes names unique after the extension is added', () => {
		expect(makeUniqueFileNames(['menu', 'menu.png', 'MENU'], 'png')).toEqual([
			'menu.png',
			'menu-2.png',
			'MENU-3.png',
		])
	})

	it('uses .jpg for JPEG and a fallback for empty names', () => {
		expect(makeUniqueFileNames(['', '...'], 'jpeg')).toEqual(['qr-code.jpg', 'qr-code-2.jpg'])
	})

	it('never repeats a name for CSV file names that collide once sanitized', () => {
		const { rows } = parseBatchInput(
			'value,filename\nhttps://example.com/1,menu.png\nhttps://example.com/2,menu.png.png\n'
				+ `https://example.com/3,${'b'.repeat(120)}\nhttps://example.com/4,${'b'.repeat(120)}`,
			'csv',
			'url',
			'Q',
		)
		const names = makeUniqueFileNames(rows.map((row) => row.fileBase), 'png')
		expect(new Set(names.map((name) => name.toLowerCase())).size).toBe(names.length)
	})
})
