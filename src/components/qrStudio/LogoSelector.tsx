import React from 'react'
import Image from 'next/image'
import { Button } from 'primereact/button'
import { Checkbox } from 'primereact/checkbox'
import { Message } from 'primereact/message'
import { Slider } from 'primereact/slider'
import { logoOptions } from '@/constants/logoOptions'
import type { StyleSettings } from '@/types/qrTypes'
import {
	ACCEPTED_LOGO_EXTENSIONS,
	ACCEPTED_LOGO_TYPES,
	MAX_LOGO_PADDING,
	MAX_LOGO_SIZE,
	MIN_LOGO_SIZE,
	clampLogoSize,
	getFirstImageFile,
	prepareLogo,
	validateLogoFile,
} from '@/utils/logoUtils'

interface LogoSelectorProps {
	style: StyleSettings
	onChange: (nextValue: Partial<StyleSettings>) => void
}

function isTypingTarget (target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable ||
			['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
	)
}

export default function LogoSelector ({ style, onChange }: LogoSelectorProps) {
	const inputRef = React.useRef<HTMLInputElement>(null)
	const [logoName, setLogoName] = React.useState<string | null>(null)
	const [error, setError] = React.useState<string | null>(null)
	const [isDragging, setIsDragging] = React.useState(false)

	const applyFile = React.useCallback(
		async (file: File | null) => {
			if (!file) {
				return
			}

			const validation = validateLogoFile(file)
			if (!validation.ok) {
				setError(validation.message)
				return
			}

			try {
				const logoSrc = await prepareLogo(file)
				setError(null)
				setLogoName(file.name || 'Pasted image')
				onChange({ logoSrc })
			} catch {
				setError(`${file.name || 'That image'} could not be read.`)
			}
		},
		[onChange],
	)

	React.useEffect(() => {
		const handlePaste = (event: ClipboardEvent) => {
			if (isTypingTarget(event.target)) {
				return
			}

			const file = getFirstImageFile(event.clipboardData?.files)
			if (file) {
				event.preventDefault()
				void applyFile(file)
			}
		}

		document.addEventListener('paste', handlePaste)
		return () => document.removeEventListener('paste', handlePaste)
	}, [applyFile])

	const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
		event.preventDefault()
		setIsDragging(false)
		void applyFile(getFirstImageFile(event.dataTransfer.files))
	}

	const handleExample = (value: string, label: string) => {
		setError(null)
		setLogoName(label)
		onChange({ logoSrc: value })
	}

	const handleRemove = () => {
		setError(null)
		setLogoName(null)
		onChange({ logoSrc: null })
	}

	const openPicker = () => inputRef.current?.click()

	return (
		<>
			<div
				className={`logo-dropzone${isDragging ? ' logo-dropzone--active' : ''}`}
				role='button'
				tabIndex={0}
				aria-describedby='logo-dropzone-hint'
				onClick={openPicker}
				onKeyDown={(event) => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault()
						openPicker()
					}
				}}
				onDragOver={(event) => {
					event.preventDefault()
					setIsDragging(true)
				}}
				onDragLeave={() => setIsDragging(false)}
				onDrop={handleDrop}
			>
				<i className='pi pi-image logo-dropzone__icon' aria-hidden='true' />
				<span className='logo-dropzone__title'>
					{style.logoSrc ? 'Replace the logo' : 'Add your logo'}
				</span>
				<span className='qr-panel__hint' id='logo-dropzone-hint'>
					Drop an image here, paste one, or click to choose. PNG, JPEG, WebP or
					SVG, up to 2 MB. It never leaves your browser.
				</span>
			</div>
			<input
				ref={inputRef}
				type='file'
				accept={`${ACCEPTED_LOGO_TYPES.join(',')},${ACCEPTED_LOGO_EXTENSIONS}`}
				className='logo-dropzone__input'
				aria-label='Choose a logo image'
				data-testid='logo-input'
				onChange={(event) => {
					void applyFile(event.target.files?.[0] ?? null)
					event.target.value = ''
				}}
			/>
			{error && <Message className='qr-panel__message' severity='error' text={error} />}
			<div className='qr-panel__examples'>
				<span className='qr-panel__hint'>Or try an example:</span>
				{logoOptions.map((option) => (
					<Button
						key={option.value}
						type='button'
						label={option.label.replace(/^Sample: /, '')}
						size='small'
						severity='secondary'
						text
						onClick={() => handleExample(option.value, option.label)}
					/>
				))}
			</div>
			{style.logoSrc && (
				<>
					<div className='qr-panel__row qr-panel__row--space-between'>
						<div className='qr-panel__logo-preview'>
							<Image
								src={style.logoSrc}
								alt='Selected logo'
								width={48}
								height={48}
								unoptimized
							/>
						</div>
						<p className='qr-panel__file-name'>{logoName ?? 'Logo'}</p>
						<Button
							type='button'
							label='Remove'
							icon='pi pi-times'
							severity='secondary'
							outlined
							size='small'
							onClick={handleRemove}
						/>
					</div>
					<div>
						<label className='qr-panel__field-label' id='logo-size-label'>
							Logo size: {Math.round(style.logoSize * 100)}% of the code
						</label>
						<Slider
							value={Math.round(style.logoSize * 100)}
							min={MIN_LOGO_SIZE * 100}
							max={MAX_LOGO_SIZE * 100}
							onChange={(event) => {
								if (typeof event.value === 'number') {
									onChange({ logoSize: clampLogoSize(event.value / 100) })
								}
							}}
							aria-labelledby='logo-size-label'
						/>
					</div>
					<div>
						<label className='qr-panel__field-label' id='logo-padding-label'>
							Padding: {style.logoPadding}
						</label>
						<Slider
							value={style.logoPadding}
							min={0}
							max={MAX_LOGO_PADDING}
							onChange={(event) => {
								if (typeof event.value === 'number') {
									onChange({ logoPadding: event.value })
								}
							}}
							aria-labelledby='logo-padding-label'
						/>
					</div>
					<div className='qr-panel__row qr-panel__row--checkbox'>
						<Checkbox
							inputId='hide-dots'
							checked={style.hideDotsBehindLogo}
							onChange={(event) =>
								onChange({ hideDotsBehindLogo: Boolean(event.checked) })
							}
						/>
						<label htmlFor='hide-dots'>Clear the dots behind the logo</label>
					</div>
					<p className='qr-panel__hint'>
						Error correction is set to the highest level (H) while a logo is
						shown, so the code still scans with its middle covered.
					</p>
				</>
			)}
		</>
	)
}
