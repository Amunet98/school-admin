import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { AdminNavLinks } from './AdminNavLinks'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useTranslation } from 'react-i18next'

export function AdminShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const { t } = useTranslation('common')

  return (
    <div className="flex min-h-screen flex-col">
      <Header onMenuClick={() => setMobileNavOpen(true)} />
      <div className="flex flex-1">
        <aside className="hidden w-56 shrink-0 border-r bg-sidebar md:block">
          <AdminNavLinks />
        </aside>
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="border-b px-4 py-3">
              <SheetTitle>{t('appName')}</SheetTitle>
            </SheetHeader>
            <AdminNavLinks onNavigate={() => setMobileNavOpen(false)} />
          </SheetContent>
        </Sheet>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
