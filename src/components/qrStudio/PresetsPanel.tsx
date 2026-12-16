import React from 'react'
import { Button } from 'primereact/button'
import { Checkbox } from 'primereact/checkbox'
import { InputText } from 'primereact/inputtext'
import { Message } from 'primereact/message'
import {
	MAX_PRESET_NAME_LENGTH,
	isBundledLogo,
	type SavedPreset,
} from '@/state/presetStore'
import type { QRSettings } from '@/types/qrTypes'

interface PresetsPanelProps {
	settings: QRSettings
	presets: SavedPreset[]
	isStorageAvailable: boolean
	onSave: (name: string, includeLogo: boolean) => Promise<void>
	onApply: (preset: SavedPreset) => void
	onDelete: (name: string) => void
	onCopyLink: () => void
}

export default function PresetsPanel ({
	settings,
	presets,
	isStorageAvailable,
	onSave,
	onApply,
	onDelete,
	onCopyLink,
}: PresetsPanelProps) {
	const [name, setName] = React.useState('')
	const [includeLogo, setIncludeLogo] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)
	const { logoSrc } = settings.style
	const hasUploadedLogo = logoSrc !== null && !isBundledLogo(logoSrc)
	const willOverwrite = presets.some(
		(preset) => preset.name.toLowerCase() === name.trim().toLowerCase(),
	)

	const handleSave = async () => {
		try {
			await onSave(name, includeLogo && hasUploadedLogo)
			setError(null)
			setName('')
		} catch (saveError) {
			setError(saveError instanceof Error ? saveError.message : String(saveError))
		}
	}

	return (
		<>
			<p className='qr-panel__hint'>
				Save the current style, logo options and export settings in this
				browser. What the code says is never saved.
			</p>
			{!isStorageAvailable && (
				<Message
					severity='warn'
					text='This browser is not letting the page store anything, so presets cannot be saved.'
				/>
			)}
			<form
				className='qr-panel__row qr-panel__row--inline'
				onSubmit={(event) => {
					event.preventDefault()
					void handleSave()
				}}
			>
				<InputText
					id='preset-name'
					value={name}
					maxLength={MAX_PRESET_NAME_LENGTH}
					placeholder='Preset name'
					aria-label='Preset name'
					className='w-full'
					onChange={(event) => setName(event.target.value)}
				/>
				<Button
					type='submit'
					label={willOverwrite ? 'Overwrite' : 'Save'}
					icon='pi pi-save'
					disabled={!name.trim() || !isStorageAvailable}
				/>
			</form>
			{hasUploadedLogo && (
				<div className='qr-panel__row qr-panel__row--checkbox'>
					<Checkbox
						inputId='preset-include-logo'
						checked={includeLogo}
						onChange={(event) => setIncludeLogo(Boolean(event.checked))}
					/>
					<label htmlFor='preset-include-logo'>
						Also save my logo (a small copy, kept only in this browser)
					</label>
				</div>
			)}
			{error && <Message severity='error' text={error} />}
			{presets.length > 0 && (
				<ul className='preset-list'>
					{presets.map((preset) => (
						<li key={preset.name} className='preset-list__item'>
							<span className='preset-list__swatch' style={{ background: preset.style.foregroundColor }} />
							<span className='preset-list__name'>
								{preset.name}
								{preset.style.logoSrc && (
									<i className='pi pi-image preset-list__logo' aria-label='with logo' />
								)}
							</span>
							<Button
								type='button'
								label='Apply'
								size='small'
								severity='secondary'
								outlined
								onClick={() => onApply(preset)}
							/>
							<Button
								type='button'
								icon='pi pi-trash'
								size='small'
								severity='danger'
								text
								aria-label={`Delete ${preset.name}`}
								onClick={() => onDelete(preset.name)}
							/>
						</li>
					))}
				</ul>
			)}
			<div className='qr-panel__actions'>
				<Button
					type='button'
					label='Copy link to this style'
					icon='pi pi-link'
					severity='secondary'
					outlined
					onClick={onCopyLink}
				/>
			</div>
			<p className='qr-panel__hint'>
				The link carries the style and export settings only: not the content,
				and not an uploaded logo.
			</p>
		</>
	)
}
