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
