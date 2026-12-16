import React from 'react'
import Image from 'next/image'
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown'
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import {
	SelectButton,
	type SelectButtonChangeEvent,
} from 'primereact/selectbutton'
import { logoOptions } from '@/constants/logoOptions'
import type { StyleSettings } from '@/types/qrTypes'
import { getObjectUrlForFile } from '@/utils/fileUtils'

interface LogoSelectorProps {
	style: StyleSettings
	onChange: (nextValue: Partial<StyleSettings>) => void
}

export default function LogoSelector ({
	style,
	onChange,
}: LogoSelectorProps) {
	const [logoSource, setLogoSource] = React.useState<'existing' | 'upload'>(
		'existing',
	)
	const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(
		null,
	)

	const logoModeOptions = [
		{ label: 'No Logo', value: false },
		{ label: 'Use Logo', value: true },
	]

	const handleLogoModeChange = (event: SelectButtonChangeEvent) => {
		const shouldUseLogo = event.value === true
		onChange({
			useLogo: shouldUseLogo,
			logoSrc: shouldUseLogo ? style.logoSrc : null,
		})

		if (!shouldUseLogo) {
			setUploadedFileName(null)
			setLogoSource('existing')
		}
	}

	const logoSourceOptions = [
		{ label: 'Existing Logo', value: 'existing' },
		{ label: 'Upload Logo', value: 'upload' },
	]

	const handleLogoSourceChange = (event: SelectButtonChangeEvent) => {
		const nextSource = event.value === 'upload' ? 'upload' : 'existing'
		setLogoSource(nextSource)
		onChange({
			logoSrc: null,
		})
		setUploadedFileName(null)
	}

	const handleLogoDropdownChange = (event: DropdownChangeEvent) => {
		const nextLogoSrc = typeof event.value === 'string' ? event.value : null
		onChange({
			logoSrc: nextLogoSrc,
		})
		setUploadedFileName(null)
	}

	function getFirstFile (event: FileUploadSelectEvent): File | null {
		const files = event.files
		if (!Array.isArray(files) || files.length === 0) {
			return null
		}

		const firstFile = files[0]
		return firstFile instanceof File ? firstFile : null
	}

	const handleLogoUpload = (event: FileUploadSelectEvent) => {
		const firstFile = getFirstFile(event)
		if (!firstFile || !firstFile.type.startsWith('image/')) {
			return
		}

		const objectUrl = getObjectUrlForFile(firstFile)
		onChange({
			useLogo: true,
			logoSrc: objectUrl,
		})
		setLogoSource('upload')
		setUploadedFileName(firstFile.name)
	}

	const handleClearLogo = () => {
		onChange({
			useLogo: false,
			logoSrc: null,
		})
		setUploadedFileName(null)
		setLogoSource('existing')
	}

	return (
		<>
			<label className='qr-panel__field-label'>Logo Mode</label>
			<SelectButton
				value={style.useLogo}
				onChange={handleLogoModeChange}
				options={logoModeOptions}
				optionLabel='label'
				className='w-full'
			/>
			{style.useLogo && (
				<>
					<label className='qr-panel__field-label'>Logo Source</label>
					<SelectButton
						value={logoSource}
						onChange={handleLogoSourceChange}
						options={logoSourceOptions}
						optionLabel='label'
						className='w-full'
					/>
					<label className='qr-panel__field-label' htmlFor='logo-dropdown'>
						{logoSource === 'existing'
							? 'Select from /public/logos'
							: 'Upload an image logo'}
					</label>
					{logoSource === 'existing' ? (
						<Dropdown
							id='logo-dropdown'
							options={logoOptions}
							value={style.logoSrc}
							onChange={handleLogoDropdownChange}
							placeholder='Choose a bundled logo'
							className='w-full'
							disabled={!style.useLogo}
						/>
					) : (
						<div className='qr-panel__row'>
							<FileUpload
								mode='basic'
								name='logoUpload'
								accept='image/*'
								chooseLabel='Choose Logo'
								customUpload
								auto
								uploadHandler={() => undefined}
								onSelect={handleLogoUpload}
							/>
							{uploadedFileName && (
								<p className='qr-panel__file-name'>{uploadedFileName}</p>
							)}
						</div>
					)}
					{style.logoSrc && (
						<div className='qr-panel__logo-preview'>
							<Image
								src={style.logoSrc}
								alt='Selected logo preview'
								width={64}
								height={64}
							/>
						</div>
					)}
					<div className='qr-panel__actions'>
						<Button
							type='button'
							label='Clear Logo'
							severity='secondary'
							outlined
							onClick={handleClearLogo}
							disabled={!style.logoSrc}
						/>
					</div>
				</>
			)}
		</>
	)
}
