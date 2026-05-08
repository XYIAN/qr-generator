import { Button } from 'primereact/button'
import { ColorPicker, type ColorPickerChangeEvent } from 'primereact/colorpicker'
import { InputSwitch, type InputSwitchChangeEvent } from 'primereact/inputswitch'
import { Message } from 'primereact/message'
import { getContrastRatio, hasLowContrast } from '@/utils/colorUtils'
import type { QRSettings } from '@/types/qrTypes'

interface ColorControlsProps {
	settings: QRSettings
	detectedLogoColor: string | null
	onChange: (nextValue: Partial<QRSettings>) => void
	onReset: () => void
}

function normalizeHex (value: string): string {
	return value.startsWith('#') ? value : `#${value}`
}

function getHexValueFromPickerEvent (
	event: ColorPickerChangeEvent,
): string | null {
	return typeof event.value === 'string' ? normalizeHex(event.value) : null
}

export default function ColorControls ({
	settings,
	detectedLogoColor,
	onChange,
	onReset,
}: ColorControlsProps) {
	const showScannabilityWarning = hasLowContrast(
		settings.foregroundColor,
		settings.backgroundColor,
	)
	const contrastRatio = getContrastRatio(
		settings.foregroundColor,
		settings.backgroundColor,
	)

	const handleForegroundChange = (event: ColorPickerChangeEvent) => {
		const value = getHexValueFromPickerEvent(event)
		if (!value) {
			return
		}

		onChange({ foregroundColor: value })
	}

	const handleBackgroundChange = (event: ColorPickerChangeEvent) => {
		const value = getHexValueFromPickerEvent(event)
		if (!value) {
			return
		}

		onChange({ backgroundColor: value })
	}

	const handleAutoMatchChange = (event: InputSwitchChangeEvent) => {
		onChange({ autoMatchLogoColor: event.value })
	}

	return (
		<>
			<h3 className='qr-panel__subheading'>Theme & Colors</h3>
			<div className='qr-panel__row qr-panel__row--space-between'>
				<label className='qr-panel__field-label' htmlFor='auto-logo-color'>
					Auto-match logo color
				</label>
				<InputSwitch
					inputId='auto-logo-color'
					checked={settings.autoMatchLogoColor}
					onChange={handleAutoMatchChange}
				/>
			</div>
			{settings.autoMatchLogoColor && detectedLogoColor && (
				<div className='qr-panel__row'>
					<p className='qr-panel__file-name'>Detected logo color</p>
					<div
						aria-label={`Detected color ${detectedLogoColor}`}
						role='img'
						style={{
							width: '48px',
							height: '24px',
							borderRadius: '4px',
							border: '1px solid #cbd5e1',
							backgroundColor: detectedLogoColor,
						}}
					/>
				</div>
			)}
			<div className='qr-panel__color-grid'>
				<div>
					<label className='qr-panel__field-label' htmlFor='fg-color'>
						Foreground
					</label>
					<ColorPicker
						id='fg-color'
						value={settings.foregroundColor.replace('#', '')}
						onChange={handleForegroundChange}
						format='hex'
						aria-label='Foreground color'
					/>
				</div>
				<div>
					<label className='qr-panel__field-label' htmlFor='bg-color'>
						Background
					</label>
					<ColorPicker
						id='bg-color'
						value={settings.backgroundColor.replace('#', '')}
						onChange={handleBackgroundChange}
						format='hex'
						aria-label='Background color'
					/>
				</div>
			</div>
			<div className='qr-panel__actions'>
				<Button
					type='button'
					label='Reset Colors'
					severity='secondary'
					outlined
					onClick={onReset}
				/>
			</div>
			{showScannabilityWarning && (
				<Message
					className='qr-panel__message'
					severity='warn'
					text={
						`Low contrast (${contrastRatio?.toFixed(2) ?? 'n/a'}:1). ` +
						'Increase contrast for reliable scanning.'
					}
				/>
			)}
			<p className='qr-panel__file-name'>
				Always test-scan custom color QR codes before sharing.
			</p>
		</>
	)
}
