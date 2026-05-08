'use client'

import { PrimeReactProvider } from 'primereact/api'

interface AppProvidersProps {
	children: React.ReactNode
}

export default function AppProviders ({ children }: AppProvidersProps) {
	return (
		<PrimeReactProvider
			value={{
				ripple: true,
				inputStyle: 'filled',
			}}
		>
			{children}
		</PrimeReactProvider>
	)
}
