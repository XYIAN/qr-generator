import { zipSync, type Zippable } from 'fflate'
import type { FileExtension } from 'qr-code-styling'
import { buildQrOptions } from '@/qr/buildQrOptions'
import { renderQr } from '@/qr/renderQr'
import type { QRSettings } from '@/types/qrTypes'
import { buildFileName } from '@/utils/exportUtils'
import type { BatchRow } from './batchRows'

/** How many codes render at the same time. */
export const BATCH_CONCURRENCY = 4

interface ExportZipInput {
	rows: BatchRow[]
	settings: QRSettings
	foregroundColor?: string
	onProgress?: (done: number, total: number) => void
	signal?: AbortSignal
}

interface SchedulerWithYield {
	yield: () => Promise<void>
}

/**
 * Lets the browser paint and handle input between rows. Not setTimeout: in a
 * background tab Chrome clamps it to once a second, which would turn a
 * 500-row export into minutes of waiting.
 */
export function yieldToBrowser (): Promise<void> {
	const scheduler = (globalThis as { scheduler?: Partial<SchedulerWithYield> })
		.scheduler
	if (typeof scheduler?.yield === 'function') {
		return scheduler.yield()
	}

	return new Promise((resolve) => {
		const channel = new MessageChannel()
		channel.port1.onmessage = () => {
			channel.port1.close()
			resolve()
		}
		channel.port2.postMessage(null)
	})
}

/**
 * Renders every valid row with the current style and packs them into one ZIP.
 * A few rows at a time, yielding between rows, so the page stays responsive.
 */
export async function exportBatchZip ({
	rows,
	settings,
	foregroundColor,
	onProgress,
	signal,
}: ExportZipInput): Promise<Blob> {
	const valid = rows.filter((row) => row.data !== null)
	const format: FileExtension = settings.output.format
	const rendered: Uint8Array[] = new Array(valid.length)
	let nextIndex = 0
	let doneCount = 0

	// A few rows render at once: most of each render is the library waiting
	// for its SVG to load as an image, not CPU work.
	const worker = async () => {
		while (nextIndex < valid.length) {
			if (signal?.aborted) {
				throw new DOMException('Export cancelled.', 'AbortError')
			}

			const index = nextIndex
			nextIndex += 1
			const blob = await renderQr(
				buildQrOptions({ settings, data: valid[index].data as string, foregroundColor }),
				format,
			)
			rendered[index] = new Uint8Array(await blob.arrayBuffer())
			doneCount += 1
			onProgress?.(doneCount, valid.length)
			await yieldToBrowser()
		}
	}

	await Promise.all(
		Array.from({ length: Math.min(BATCH_CONCURRENCY, valid.length) }, worker),
	)
	if (signal?.aborted) {
		throw new DOMException('Export cancelled.', 'AbortError')
	}

	const files: Zippable = {}
	valid.forEach((row, index) => {
		files[buildFileName(row.fileBase, 'qr-code', format)] = [
			rendered[index],
			// PNG, JPEG and WebP are already compressed; only SVG shrinks.
			{ level: format === 'svg' ? 6 : 0 },
		]
	})

	return new Blob([zipSync(files) as Uint8Array<ArrayBuffer>], {
		type: 'application/zip',
	})
}
