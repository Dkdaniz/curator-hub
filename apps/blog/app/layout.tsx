import "./globals.css"
import { I18nProvider } from "@/components/i18n-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { NuqsAdapter } from "nuqs/adapters/next/app"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased font-mono">
      <body>
        <ThemeProvider>
          <NuqsAdapter>
            <I18nProvider>{children}</I18nProvider>
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  )
}
