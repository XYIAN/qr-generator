import { fail, ok, type EncodeResult } from './types'

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass'

export interface WifiFields {
	ssid: string
	password: string
	security: WifiSecurity
	hidden: boolean
}

/** Backslash-escapes the characters the WIFI: format reserves. */
export function escapeWifiValue (value: string): string {
	return value.replace(/([\\;,:"])/g, '\\$1')
}

/** Joins a network with the de facto `WIFI:T:...;S:...;P:...;;` format. */
export function encodeWifi ({ ssid, password, security, hidden }: WifiFields): EncodeResult {
	if (!ssid) {
		return fail('Enter the network name.')
	}

	if (security !== 'nopass' && !password) {
		return fail('Enter the password, or choose "No password".')
	}

	const parts = [`T:${security}`, `S:${escapeWifiValue(ssid)}`]
	if (security !== 'nopass') {
		parts.push(`P:${escapeWifiValue(password)}`)
	}

	if (hidden) {
		parts.push('H:true')
	}

	return ok(`WIFI:${parts.join(';')};;`)
}
