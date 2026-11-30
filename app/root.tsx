import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'

import type { Route } from './+types/root'
import { SkipLink } from './components/SkipLink'

import styles from './styles/main.css?inline'

const inlineStyles = { __html: styles }

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/favicon-v2.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon-v2.png' },
  ...['fraunces-latin-wght-normal', 'jost-latin-wght-normal'].map((file) => ({
    rel: 'preload',
    href: `/fonts/${file}.woff2`,
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous' as const,
  })),
]

export function Layout({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <style dangerouslySetInnerHTML={inlineStyles} />
      </head>
      <body>
        <SkipLink />
        {children}
        {/* The built page needs no script: it is static, and CSS does everything that moves. The dev
            server keeps React's, for live reload. */}
        {import.meta.env.DEV ? (
          <>
            <ScrollRestoration />
            <Scripts />
          </>
        ) : null}
      </body>
    </html>
  )
}

export default function App(): React.ReactElement {
  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps): React.ReactElement {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main>
      <h1>{isNotFound ? 'Página não encontrada' : 'Algo deu errado'}</h1>
      <p>
        {isNotFound
          ? 'O endereço que você tentou abrir não existe.'
          : 'Tente novamente em instantes.'}
      </p>
    </main>
  )
}
