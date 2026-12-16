import { Message } from 'primereact/message'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Panel } from 'primereact/panel'
import { addHttpsPrefix, isValidHttpUrl } from '@/utils/urlUtils'
import type {
	ContentSettings,
	QRSettings,
	StyleSettings,
} from '@/types/qrTypes'
import LogoSelector from './LogoSelector'
import StyleControls from './StyleControls'

interface QRFormPanelProps {
	settings: QRSettings
	detectedLogoColor: string | null
	onContentChange: (nextValue: Partial<ContentSettings>) => void
	onStyleChange: (nextValue: Partial<StyleSettings>) => void
	onReset: () => void
}

export default function QRFormPanel ({
	settings,
	detectedLogoColor,
	onContentChange,
	onStyleChange,
	onReset,
}: QRFormPanelProps) {
	const { url } = settings.content
	const isUrlValid = isValidHttpUrl(url)
	const showUrlError = !isUrlValid
	const urlErrorText = !url.trim()
		? 'URL is required.'
		: 'URL must start with http:// or https://'

	const handleAddHttps = () => {
		const nextUrl = addHttpsPrefix(url)
		onContentChange({ url: nextUrl })
	}

	return (
		<div className='qr-panel'>
			<div className='qr-panel__header'>
				<h2>QR Settings</h2>
				<p>Choose what it opens, add a logo if you like, and style it.</p>
			</div>
			<Panel header='Paste a URL' className='qr-panel__section'>
				<p className='qr-panel__hint'>Paste a URL</p>
				<label className='qr-panel__field-label' htmlFor='url-input'>
					Destination URL
				</label>
				<div className='qr-panel__row qr-panel__row--inline'>
					<InputText
						id='url-input'
						value={url}
						onChange={(event) => onContentChange({ url: event.target.value })}
						placeholder='https://example.com'
						className='w-full'
					/>
					<Button
						type='button'
						label='Add https://'
						severity='secondary'
						outlined
						onClick={handleAddHttps}
						disabled={!url.trim() || isUrlValid}
					/>
				</div>
				{showUrlError && (
					<Message className='qr-panel__message' severity='warn' text={urlErrorText} />
				)}
			</Panel>
			<Panel header='Logo' className='qr-panel__section'>
				<p className='qr-panel__hint'>Optional. Put any logo in the middle of the code.</p>
				<LogoSelector style={settings.style} onChange={onStyleChange} />
			</Panel>
			<Panel header='Style' className='qr-panel__section'>
				<StyleControls
					style={settings.style}
					format={settings.output.format}
					detectedLogoColor={detectedLogoColor}
					onChange={onStyleChange}
					onReset={onReset}
				/>
			</Panel>
		</div>
	)
}
