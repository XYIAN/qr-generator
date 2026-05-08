import { Message } from 'primereact/message'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Panel } from 'primereact/panel'
import { addHttpsPrefix, isValidHttpUrl } from '@/utils/urlUtils'
import type { QRSettings } from '@/types/qrTypes'
import LogoSelector from './LogoSelector'
import ColorControls from './ColorControls'

interface QRFormPanelProps {
	settings: QRSettings
	detectedLogoColor: string | null
	onChange: (nextValue: Partial<QRSettings>) => void
	onReset: () => void
}

export default function QRFormPanel ({
	settings,
	detectedLogoColor,
	onChange,
	onReset,
}: QRFormPanelProps) {
	const isUrlValid = isValidHttpUrl(settings.url)
	const showUrlError = !isUrlValid
	const urlErrorText = !settings.url.trim()
		? 'URL is required.'
		: 'URL must start with http:// or https://'

	const handleAddHttps = () => {
		const nextUrl = addHttpsPrefix(settings.url)
		onChange({ url: nextUrl })
	}

	return (
		<div className='qr-panel'>
			<div className='qr-panel__header'>
				<h2>QR Settings</h2>
				<p>Paste a URL, brand it if needed, and tune colors.</p>
			</div>
			<Panel header='Paste a URL' className='qr-panel__section'>
				<p className='qr-panel__hint'>Paste a URL</p>
				<label className='qr-panel__field-label' htmlFor='url-input'>
					Destination URL
				</label>
				<div className='qr-panel__row qr-panel__row--inline'>
					<InputText
						id='url-input'
						value={settings.url}
						onChange={(event) => onChange({ url: event.target.value })}
						placeholder='https://example.com'
						className='w-full'
					/>
					<Button
						type='button'
						label='Add https://'
						severity='secondary'
						outlined
						onClick={handleAddHttps}
						disabled={!settings.url.trim() || isUrlValid}
					/>
				</div>
				{showUrlError && (
					<Message className='qr-panel__message' severity='warn' text={urlErrorText} />
				)}
			</Panel>
			<Panel header='Branding' className='qr-panel__section'>
				<p className='qr-panel__hint'>Choose whether to brand the QR code</p>
				<LogoSelector settings={settings} onChange={onChange} />
			</Panel>
			<Panel header='Color Controls' className='qr-panel__section'>
				<ColorControls
					settings={settings}
					detectedLogoColor={detectedLogoColor}
					onChange={onChange}
					onReset={onReset}
				/>
			</Panel>
		</div>
	)
}
