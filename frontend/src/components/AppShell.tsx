import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  LayoutGrid,
  KeyRound,
  ShieldCheck,
  Cpu,
  Users,
  ScrollText,
  LogOut,
  Key,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { auth, instance } from "@/lib/api"

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutGrid },
  { to: "/keys", label: "Virtual Keys", icon: KeyRound },
  { to: "/providers", label: "Provider Keys", icon: ShieldCheck },
  { to: "/models", label: "Model Registry", icon: Cpu },
  { to: "/teams", label: "Teams", icon: Users },
  { to: "/logs", label: "Request Logs", icon: ScrollText },
]

export default function AppShell() {
  const navigate = useNavigate()
  const user = auth.user()

  const signOut = () => {
    auth.clear()
    navigate("/login", { replace: true })
  }

  return (
    <div className="flex min-h-[100dvh]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Key className="size-4 text-primary-foreground" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight">KeyForge</div>
            <div className="truncate text-xs text-muted-foreground">{instance.name()}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 h-4 w-0.5 rounded-full bg-primary" />
                  )}
                  <item.icon className="size-4 shrink-0" strokeWidth={1.75} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-sidebar-border px-3 py-3">
          <div className="truncate px-3 pb-1 text-xs text-muted-foreground">
            {user?.email ?? "admin"}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <LogOut className="size-4" strokeWidth={1.75} />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:pl-60">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Gateway Operational
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground md:hidden">
            <button
              onClick={signOut}
              className="rounded-md px-2 py-1 hover:text-foreground"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 px-6 py-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}