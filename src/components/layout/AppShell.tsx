import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MobileNav from './MobileNav'
import GlobalModals from '../modals/GlobalModals'

interface AppShellProps {
  children: React.ReactNode
  role?: string
  unreadAlerts?: number
}

export default function AppShell({ children, role, unreadAlerts }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F5F2]">
      <Sidebar role={role} unreadAlerts={unreadAlerts} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
        <MobileNav />
        <GlobalModals />
      </div>
    </div>
  )
}


