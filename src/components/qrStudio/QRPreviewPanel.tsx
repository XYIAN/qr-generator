import type React from 'react'

interface QRPreviewPanelProps {
	containerRef: React.RefObject<HTMLDivElement | null>
}

export default function QRPreviewPanel ({ containerRef }: QRPreviewPanelProps) {
	return (
		<div className='preview-panel__canvas'>
			<div ref={containerRef} className='preview-panel__qr-host' />
		</div>
	)
}
