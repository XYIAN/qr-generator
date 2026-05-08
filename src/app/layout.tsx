import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import AppProviders from '@/components/providers/AppProviders'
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
	title: 'Xyian QR Studio',
	description: 'Create polished branded QR codes for Xyian.',
}

interface RootLayoutProps {
	children: React.ReactNode
}

export default function RootLayout ({ children }: RootLayoutProps) {
	return (
		<html lang='en'>
			<body className={inter.className}>
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	)
}
