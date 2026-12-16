import type { ContentSettings } from '@/types/qrTypes'

export function getObjectUrlForFile (file: File): string {
	return URL.createObjectURL(file)
}

export function revokeObjectUrl (value: string): void {
	URL.revokeObjectURL(value)
}

export function isObjectUrl (value: string | null): value is string {
	return typeof value === 'string' && value.startsWith('blob:')
}

export function getDownloadFileName (urlValue: string): string {
	try {
		const parsed = new URL(urlValue)
		const normalizedHost = parsed.hostname.replace(/^www\./, '')
		const hostLabel = normalizedHost.split('.')[0]
		if (!hostLabel) {
			return 'qr-code.png'
		}

		return `${hostLabel}-qr.png`
	} catch {
		return 'qr-code.png'
	}
}

/** Saves a blob through a temporary link. Browser only. */
export function downloadBlob (blob: Blob, fileName: string): void {
	const objectUrl = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.href = objectUrl
	link.download = fileName
	document.body.append(link)
	link.click()
	link.remove()
	setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
}

/** File name (without extension) to suggest for the current content. */
export function getDefaultFileBase (content: ContentSettings): string {
	if (content.type === 'url') {
		return getDownloadFileName(content.url).replace(/\.png$/, '')
	}

	return `${content.type}-qr`
}
