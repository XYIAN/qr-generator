export function getObjectUrlForFile (file: File): string {
	return URL.createObjectURL(file)
}

export function revokeObjectUrl (value: string): void {
	URL.revokeObjectURL(value)
}

export function isObjectUrl (value: string | null): value is string {
	return typeof value === 'string' && value.startsWith('blob:')
}
