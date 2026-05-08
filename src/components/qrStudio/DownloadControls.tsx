import { Button } from 'primereact/button'
import { Message } from 'primereact/message'

interface DownloadControlsProps {
	onDownloadPng: () => void
	isDownloadDisabled: boolean
}

export default function DownloadControls ({
	onDownloadPng,
	isDownloadDisabled,
}: DownloadControlsProps) {
	return (
		<div className='download-controls'>
			<p className='qr-panel__hint'>Preview before downloading</p>
			<Button
				type='button'
				label='Download PNG'
				icon='pi pi-download'
				onClick={onDownloadPng}
				disabled={isDownloadDisabled}
				className='download-controls__button'
			/>
			{isDownloadDisabled && (
				<Message
					severity='warn'
					text='Enter a valid URL to enable download.'
					className='download-controls__warning'
				/>
			)}
		</div>
	)
}
