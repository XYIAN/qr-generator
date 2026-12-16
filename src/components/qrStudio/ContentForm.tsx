import type React from 'react'
import { Button } from 'primereact/button'
import { Checkbox } from 'primereact/checkbox'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { InputTextarea } from 'primereact/inputtextarea'
import { Message } from 'primereact/message'
import type { ErrorCorrectionLevel } from 'qr-code-styling'
import { getCapacityReport } from '@/qr/capacity'
import type { ContentSettings, ContentType } from '@/types/qrTypes'
import { encodeContent } from '@/utils/encoders'
import type { ContactFields } from '@/utils/encoders/contact'
import type { WifiSecurity } from '@/utils/encoders/wifi'
import { addHttpsPrefix, isValidHttpUrl } from '@/utils/urlUtils'

interface ContentFormProps {
	content: ContentSettings
	errorCorrectionLevel: ErrorCorrectionLevel
	onChange: (nextValue: Partial<ContentSettings>) => void
}

const TYPE_OPTIONS: { label: string, value: ContentType, icon: string }[] = [
	{ label: 'Website', value: 'url', icon: 'pi pi-globe' },
	{ label: 'Text', value: 'text', icon: 'pi pi-align-left' },
	{ label: 'Wi-Fi network', value: 'wifi', icon: 'pi pi-wifi' },
	{ label: 'Email', value: 'email', icon: 'pi pi-envelope' },
	{ label: 'Phone call', value: 'phone', icon: 'pi pi-phone' },
	{ label: 'Text message (SMS)', value: 'sms', icon: 'pi pi-comment' },
	{ label: 'Contact card', value: 'contact', icon: 'pi pi-id-card' },
]

const SECURITY_OPTIONS: { label: string, value: WifiSecurity }[] = [
	{ label: 'WPA / WPA2 / WPA3', value: 'WPA' },
	{ label: 'WEP', value: 'WEP' },
	{ label: 'No password', value: 'nopass' },
]

const CONTACT_FIELDS: {
	key: keyof ContactFields
	label: string
	type?: string
	autoComplete: string
}[] = [
	{ key: 'firstName', label: 'First name', autoComplete: 'given-name' },
	{ key: 'lastName', label: 'Last name', autoComplete: 'family-name' },
	{ key: 'organization', label: 'Organisation', autoComplete: 'organization' },
	{ key: 'title', label: 'Job title', autoComplete: 'organization-title' },
	{ key: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
	{ key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
	{ key: 'website', label: 'Website', type: 'url', autoComplete: 'url' },
]

interface FieldProps {
	id: string
	label: string
	children: React.ReactNode
}

function Field ({ id, label, children }: FieldProps) {
	return (
		<div>
			<label className='qr-panel__field-label' htmlFor={id}>
				{label}
			</label>
			{children}
		</div>
	)
}

export default function ContentForm ({
	content,
	errorCorrectionLevel,
	onChange,
}: ContentFormProps) {
	const result = encodeContent(content)
	const capacity = result.ok
		? getCapacityReport(result.data, errorCorrectionLevel)
		: null

	const renderFields = () => {
		switch (content.type) {
			case 'text':
				return (
					<Field id='content-text' label='Text'>
						<InputTextarea
							id='content-text'
							value={content.text}
							rows={4}
							autoResize
							className='w-full'
							onChange={(event) => onChange({ text: event.target.value })}
						/>
					</Field>
				)
			case 'wifi':
				return (
					<>
						<Field id='wifi-ssid' label='Network name (SSID)'>
							<InputText
								id='wifi-ssid'
								value={content.wifi.ssid}
								className='w-full'
								autoComplete='off'
								onChange={(event) =>
									onChange({ wifi: { ...content.wifi, ssid: event.target.value } })}
							/>
						</Field>
						<Field id='wifi-security' label='Security'>
							<Dropdown
								inputId='wifi-security'
								value={content.wifi.security}
								options={SECURITY_OPTIONS}
								className='w-full'
								onChange={(event) =>
									onChange({ wifi: { ...content.wifi, security: event.value } })}
							/>
						</Field>
						{content.wifi.security !== 'nopass' && (
							<Field id='wifi-password' label='Password'>
								<InputText
									id='wifi-password'
									value={content.wifi.password}
									className='w-full'
									autoComplete='off'
									onChange={(event) =>
										onChange({
											wifi: { ...content.wifi, password: event.target.value },
										})}
								/>
							</Field>
						)}
						<div className='qr-panel__row qr-panel__row--checkbox'>
							<Checkbox
								inputId='wifi-hidden'
								checked={content.wifi.hidden}
								onChange={(event) =>
									onChange({ wifi: { ...content.wifi, hidden: Boolean(event.checked) } })}
							/>
							<label htmlFor='wifi-hidden'>Hidden network</label>
						</div>
						<p className='qr-panel__hint'>
							The password is stored in the code itself, so anyone who can see
							the code can join the network.
						</p>
					</>
				)
			case 'email':
				return (
					<>
						<Field id='email-to' label='To'>
							<InputText
								id='email-to'
								type='email'
								value={content.email.to}
								className='w-full'
								onChange={(event) =>
									onChange({ email: { ...content.email, to: event.target.value } })}
							/>
						</Field>
						<Field id='email-subject' label='Subject (optional)'>
							<InputText
								id='email-subject'
								value={content.email.subject}
								className='w-full'
								onChange={(event) =>
									onChange({ email: { ...content.email, subject: event.target.value } })}
							/>
						</Field>
						<Field id='email-body' label='Message (optional)'>
							<InputTextarea
								id='email-body'
								value={content.email.body}
								rows={3}
								autoResize
								className='w-full'
								onChange={(event) =>
									onChange({ email: { ...content.email, body: event.target.value } })}
							/>
						</Field>
					</>
				)
			case 'phone':
				return (
					<Field id='phone-number' label='Phone number'>
						<InputText
							id='phone-number'
							type='tel'
							value={content.phone}
							placeholder='+1 555 010 0000'
							className='w-full'
							onChange={(event) => onChange({ phone: event.target.value })}
						/>
					</Field>
				)
			case 'sms':
				return (
					<>
						<Field id='sms-number' label='Phone number'>
							<InputText
								id='sms-number'
								type='tel'
								value={content.sms.number}
								placeholder='+1 555 010 0000'
								className='w-full'
								onChange={(event) =>
									onChange({ sms: { ...content.sms, number: event.target.value } })}
							/>
						</Field>
						<Field id='sms-message' label='Message (optional)'>
							<InputTextarea
								id='sms-message'
								value={content.sms.message}
								rows={3}
								autoResize
								className='w-full'
								onChange={(event) =>
									onChange({ sms: { ...content.sms, message: event.target.value } })}
							/>
						</Field>
					</>
				)
			case 'contact':
				return (
					<div className='qr-panel__color-grid'>
						{CONTACT_FIELDS.map((field) => (
							<Field key={field.key} id={`contact-${field.key}`} label={field.label}>
								<InputText
									id={`contact-${field.key}`}
									type={field.type}
									autoComplete={field.autoComplete}
									value={content.contact[field.key]}
									className='w-full'
									onChange={(event) =>
										onChange({
											contact: { ...content.contact, [field.key]: event.target.value },
										})}
								/>
							</Field>
						))}
					</div>
				)
			case 'url':
			default: {
				const isUrlValid = isValidHttpUrl(content.url)
				return (
					<Field id='url-input' label='Web address'>
						<div className='qr-panel__row qr-panel__row--inline'>
							<InputText
								id='url-input'
								type='url'
								value={content.url}
								placeholder='https://example.com'
								className='w-full'
								onChange={(event) => onChange({ url: event.target.value })}
							/>
							<Button
								type='button'
								label='Add https://'
								severity='secondary'
								outlined
								onClick={() => onChange({ url: addHttpsPrefix(content.url) })}
								disabled={!content.url.trim() || isUrlValid}
							/>
						</div>
					</Field>
				)
			}
		}
	}

	return (
		<>
			<Field id='content-type' label='What should it open?'>
				<Dropdown
					inputId='content-type'
					value={content.type}
					options={TYPE_OPTIONS}
					className='w-full'
					itemTemplate={(option: (typeof TYPE_OPTIONS)[number]) => (
						<span className='qr-panel__option'>
							<i className={option.icon} aria-hidden='true' /> {option.label}
						</span>
					)}
					onChange={(event) => onChange({ type: event.value as ContentType })}
				/>
			</Field>
			{renderFields()}
			{!result.ok && (
				<Message className='qr-panel__message' severity='warn' text={result.error} />
			)}
			{capacity && (
				<p
					className={`qr-panel__hint qr-panel__capacity qr-panel__capacity--${capacity.status}`}
					data-testid='capacity'
				>
					{capacity.bytes.toLocaleString()} of {capacity.maxBytes.toLocaleString()}{' '}
					bytes
					{capacity.moduleCount !== null &&
						`, ${capacity.moduleCount} x ${capacity.moduleCount} modules`}
				</p>
			)}
			{capacity?.status === 'dense' && (
				<Message
					className='qr-panel__message'
					severity='info'
					text='This is a dense code. Print it larger, or shorten the content, so phones can read it.'
				/>
			)}
			{capacity?.status === 'too-long' && (
				<Message
					className='qr-panel__message'
					severity='error'
					text={`Too long for a QR code at error correction level ${errorCorrectionLevel}. Shorten the content${errorCorrectionLevel === 'H' ? ' or remove the logo' : ''}.`}
				/>
			)}
		</>
	)
}
