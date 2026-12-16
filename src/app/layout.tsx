import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import AppProviders from '@/components/providers/AppProviders'
import { BRAND } from '@/constants/brand'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'
import 'primereact/resources/themes/lara-dark-indigo/theme.css'
import 'primereact/resources/primereact.min.css'
import '@/styles/globals.scss'

const inter = Inter({
	subsets: ['latin'],
	display: 'swap',
})

export const metadata: Metadata = {
	title: BRAND.name,
	description: BRAND.description,
}

interface RootLayoutProps {
	children: React.ReactNode
}

export default function RootLayout ({ children }: RootLayoutProps) {
	return (
		<html
			lang='en'
			style={{ '--brand-primary': BRAND.accentColor } as React.CSSProperties}
		>
			<body className={inter.className}>
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	)
}
