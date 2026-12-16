import type React from 'react'

interface QRPreviewPanelProps {
	containerRef: React.RefObject<HTMLDivElement | null>
	/** Shows a checkerboard behind the code so transparency is visible. */
	isTransparent?: boolean
}

export default function QRPreviewPanel ({
	containerRef,
	isTransparent = false,
}: QRPreviewPanelProps) {
	return (
		<div className='preview-panel__canvas'>
			<div
				ref={containerRef}
				className={`preview-panel__qr-host${isTransparent ? ' preview-panel__qr-host--transparent' : ''}`}
				data-testid='qr-preview'
			/>
		</div>
	)
}
