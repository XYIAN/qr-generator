import QRCodeStyling, { type FileExtension, type Options } from 'qr-code-styling'

/**
 * Renders a code off-screen and returns it as a file. Used for downloads and
 * batch export, so a large export never touches the on-screen preview.
 */
export async function renderQr (
	options: Options,
	extension: FileExtension,
): Promise<Blob> {
	const qr = new QRCodeStyling({ ...options, type: 'svg' })
	const raw = await qr.getRawData(extension)
	if (!(raw instanceof Blob)) {
		throw new Error('Could not render the QR code.')
	}

	return raw
}
