import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'

import { Header } from '#/features/shared'
import { queryClient } from '#/lib/queryClient'

import baseCss from '../styles/base.css?url'
import layoutCss from '../styles/layout.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Inbot',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: baseCss,
      },
      {
        rel: 'stylesheet',
        href: layoutCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <div className="app">
            <Header />
            <div className="app-main">{children}</div>
          </div>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}
