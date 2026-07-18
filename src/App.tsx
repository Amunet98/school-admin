import type { ReactNode } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider, useAuth } from '@/auth/AuthProvider'
import { queryClient } from '@/lib/query-client'
import { AppRouter } from '@/router'

function Bootstrap({ children }: { children: ReactNode }) {
  const { isBootstrapping } = useAuth()
  if (isBootstrapping) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">…</div>
  }
  return <>{children}</>
}

function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="school_admin.theme"
    >
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <TooltipProvider>
              <Bootstrap>
                <AppRouter />
              </Bootstrap>
              <Toaster />
            </TooltipProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
