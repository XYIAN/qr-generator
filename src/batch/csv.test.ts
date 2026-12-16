import { describe, expect, it } from 'vitest'
import { parseCsv } from './csv'

describe('parseCsv', () => {
	it('splits rows and fields', () => {
		expect(parseCsv('a,b\nc,d')).toEqual([
			['a', 'b'],
			['c', 'd'],
		])
	})

	it('handles CRLF, a lone CR and a trailing newline', () => {
		expect(parseCsv('a,b\r\nc,d\r\n')).toEqual([
			['a', 'b'],
			['c', 'd'],
		])
		expect(parseCsv('a\rb')).toEqual([['a'], ['b']])
	})

	it('reads quoted fields with commas, newlines and doubled quotes', () => {
		expect(parseCsv('"a,b","say ""hi""","line 1\nline 2"')).toEqual([
			['a,b', 'say "hi"', 'line 1\nline 2'],
		])
	})

	it('keeps empty fields but skips blank lines', () => {
		expect(parseCsv('a,,c\n\n\n,b,')).toEqual([
			['a', '', 'c'],
			['', 'b', ''],
		])
	})

	it('strips a byte order mark', () => {
		expect(parseCsv('﻿value\nx')).toEqual([['value'], ['x']])
	})

	it('treats a quote inside an unquoted field as text', () => {
		expect(parseCsv('5" screen,b')).toEqual([['5" screen', 'b']])
	})

	it('returns nothing for empty input', () => {
		expect(parseCsv('')).toEqual([])
		expect(parseCsv('\n\n')).toEqual([])
	})
})
