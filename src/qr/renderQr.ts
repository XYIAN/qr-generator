import QRCodeStyling, { type FileExtension, type Options } from 'qr-code-styling'
import { getModuleCount } from './qrMatrix'

/**
 * Renders a code off-screen and returns it as a file. Used for downloads and
 * batch export, so a large export never touches the on-screen preview.
 */
export async function renderQr (
	options: Options,
	extension: FileExtension,
): Promise<Blob> {
	// qr-code-styling throws from inside its own async drawing when the code
	// has more modules than the image has pixels, and its promise then never
	// settles. Catch that case first so callers get an error, not a hang.
	const edge = Math.min(options.width ?? 300, options.height ?? 300)
	const moduleCount = getModuleCount(
		options.data ?? '',
		options.qrOptions?.errorCorrectionLevel ?? 'Q',
	)
	if (moduleCount !== null && moduleCount > edge) {
		throw new Error(
			`This code is ${moduleCount} modules across and does not fit in ${edge} px. Choose a larger size.`,
		)
	}

	const qr = new QRCodeStyling({ ...options, type: 'svg' })
	const raw = await qr.getRawData(extension)
	if (!(raw instanceof Blob)) {
		throw new Error('Could not render the QR code.')
	}

	return raw
}
