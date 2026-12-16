import { unzipSync } from 'fflate'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { parseBatchInput } from './batchRows'
import { exportBatchZip, yieldToBrowser } from './exportZip'

vi.mock('@/qr/renderQr', () => ({
	renderQr: vi.fn(async (options: { data: string }, extension: string) =>
		new Blob([`${extension}:${options.data}`]),
	),
}))

const rows = parseBatchInput(
	'https://example.com/a\nnot a url\nhttps://example.com/b',
	'list',
	'url',
	'Q',
).rows

describe('exportBatchZip', () => {
	it('puts one file per valid row in the ZIP, named and in the chosen format', async () => {
		const settings = {
			...DEFAULT_QR_SETTINGS,
			output: { ...DEFAULT_QR_SETTINGS.output, format: 'svg' as const },
		}
		const zip = await exportBatchZip({ rows, settings })
		expect(zip.type).toBe('application/zip')
		const files = unzipSync(new Uint8Array(await zip.arrayBuffer()))
		expect(Object.keys(files)).toEqual(['example-qr.svg', 'example-qr-2.svg'])
		expect(new TextDecoder().decode(files['example-qr.svg'])).toBe(
			'svg:https://example.com/a',
		)
	})

	it('reports progress for each rendered code', async () => {
		const onProgress = vi.fn()
		await exportBatchZip({ rows, settings: DEFAULT_QR_SETTINGS, onProgress })
		expect(onProgress.mock.calls).toEqual([
			[1, 2],
			[2, 2],
		])
	})

	it('keeps the input order in the ZIP when rows finish out of order', async () => {
		const { renderQr } = await import('@/qr/renderQr')
		vi.mocked(renderQr).mockImplementation(async (options) => {
			const data = String(options.data)
			await new Promise((resolve) => setTimeout(resolve, data.endsWith('a') ? 30 : 0))
			return new Blob([data])
		})
		const many = parseBatchInput(
			'https://example.com/a\nhttps://example.org/b\nhttps://example.net/c',
			'list',
			'url',
			'Q',
		).rows
		const zip = await exportBatchZip({ rows: many, settings: DEFAULT_QR_SETTINGS })
		const files = unzipSync(new Uint8Array(await zip.arrayBuffer()))
		expect(Object.keys(files)).toEqual(['example-qr.png', 'example-qr-2.png', 'example-qr-3.png'])
		expect(new TextDecoder().decode(files['example-qr.png'])).toBe('https://example.com/a')
	})

	it('stops when cancelled', async () => {
		const controller = new AbortController()
		controller.abort()
		await expect(
			exportBatchZip({ rows, settings: DEFAULT_QR_SETTINGS, signal: controller.signal }),
		).rejects.toThrow('Export cancelled.')
	})

	it('yields without timers, so background tabs are not throttled', async () => {
		vi.useFakeTimers()
		try {
			await expect(yieldToBrowser()).resolves.toBeUndefined()
		} finally {
			vi.useRealTimers()
		}
	})
})

describe('exportBatchZip: failures and cancel', () => {
	const many = parseBatchInput(
		Array.from({ length: 12 }, (_, index) => `https://example.com/${index}`).join('\n'),
		'list',
		'url',
		'Q',
	).rows

	it('stops every worker after one render fails and reports no late progress', async () => {
		const { renderQr } = await import('@/qr/renderQr')
		let calls = 0
		vi.mocked(renderQr).mockImplementation(async (options) => {
			calls += 1
			const data = String(options.data)
			if (data.endsWith('/1')) {
				throw new Error('render failed')
			}

			await new Promise((resolve) => setTimeout(resolve, 10))
			return new Blob([data])
		})
		const onProgress = vi.fn()
		await expect(
			exportBatchZip({ rows: many, settings: DEFAULT_QR_SETTINGS, onProgress }),
		).rejects.toThrow('render failed')
		const callsAtFailure = calls
		const progressAtFailure = onProgress.mock.calls.length
		await new Promise((resolve) => setTimeout(resolve, 50))
		expect(calls).toBe(callsAtFailure)
		expect(calls).toBeLessThan(many.length)
		expect(onProgress.mock.calls.length).toBe(progressAtFailure)
	})

	it('reports no progress after a cancel mid-export', async () => {
		const { renderQr } = await import('@/qr/renderQr')
		vi.mocked(renderQr).mockImplementation(async (options) => {
			await new Promise((resolve) => setTimeout(resolve, 10))
			return new Blob([String(options.data)])
		})
		const controller = new AbortController()
		const onProgress = vi.fn((done: number) => {
			if (done === 2) {
				controller.abort()
			}
		})
		await expect(
			exportBatchZip({
				rows: many,
				settings: DEFAULT_QR_SETTINGS,
				onProgress,
				signal: controller.signal,
			}),
		).rejects.toThrow('Export cancelled.')
		const progressAtCancel = onProgress.mock.calls.length
		await new Promise((resolve) => setTimeout(resolve, 50))
		expect(onProgress.mock.calls.length).toBe(progressAtCancel)
		expect(progressAtCancel).toBeLessThan(many.length)
	})
})
