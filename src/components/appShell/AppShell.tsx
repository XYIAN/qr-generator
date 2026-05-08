import { Card } from 'primereact/card'

interface AppShellProps {
	title: string
	subtitle: string
	children: React.ReactNode
}

export default function AppShell ({
	title,
	subtitle,
	children,
}: AppShellProps) {
	return (
		<div className='app-shell'>
			<div className='app-shell__container'>
				<Card className='app-shell__hero'>
					<h1 className='app-shell__title'>{title}</h1>
					<p className='app-shell__subtitle'>{subtitle}</p>
				</Card>
				<div className='app-shell__content'>{children}</div>
			</div>
		</div>
	)
}
