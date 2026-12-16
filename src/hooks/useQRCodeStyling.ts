import React from 'react'
import QRCodeStyling, { type Options } from 'qr-code-styling'

interface UseQrPreviewResult {
	containerRef: React.RefObject<HTMLDivElement | null>
}

/** Draws `options` into `containerRef` and keeps it in sync. */
export function useQrPreview (options: Options): UseQrPreviewResult {
	const containerRef = React.useRef<HTMLDivElement | null>(null)
	const qrRef = React.useRef<QRCodeStyling | null>(null)

	React.useEffect(() => {
		if (!containerRef.current) {
			return
		}

		if (!qrRef.current) {
			qrRef.current = new QRCodeStyling({ ...options, type: 'canvas' })
			containerRef.current.innerHTML = ''
			qrRef.current.append(containerRef.current)
			return
		}

		qrRef.current.update(options)
	}, [options])

	return { containerRef }
}
