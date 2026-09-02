import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Key } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, auth, instance } from "@/lib/api"
import { extractCompanyName } from "@/lib/format"
import type { AuthResponse } from "@/types"

export default function Signup() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [companyEdited, setCompanyEdited] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleEmailChange = (value: string) => {
    setEmail(value)
    if (!companyEdited) setCompanyName(extractCompanyName(value))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await api.post<AuthResponse>("/auth/signup", {
        full_name: fullName || undefined,
        email,
        password,
        company_name: companyName,
      })
      if (res.access_token) {
        auth.save(res.access_token, res.user)
        instance.setName(companyName)
        navigate("/dashboard", { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed")
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-10 lg:flex">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 20% 0%, oklch(0.765 0.17 163.22 / 0.07), transparent 70%)",
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Key className="size-4 text-primary-foreground" strokeWidth={2} />
          </div>
          <span className="text-sm font-semibold tracking-tight">KeyForge</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold tracking-tighter">
            First run setup.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Create the initial superadmin account. This account owns the
            instance and can issue virtual keys to teams and clients.
          </p>
        </div>

        <div className="relative font-mono text-xs text-muted-foreground">
          role: superadmin
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <Key className="size-4 text-primary-foreground" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold tracking-tight">KeyForge</span>
          </div>

          <h1 className="text-xl font-semibold tracking-tight">Create your instance</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            This sets up your organization and admin account.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name <span className="text-muted-foreground">(optional)</span></Label>
              <Input
                id="full_name"
                type="text"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Admin email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@acme.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Admin password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company_name">Company / instance name</Label>
              <Input
                id="company_name"
                type="text"
                placeholder="Acme Corp"
                minLength={2}
                required
                value={companyName}
                onChange={(e) => {
                  setCompanyEdited(true)
                  setCompanyName(e.target.value)
                }}
              />
              <p className="text-xs text-muted-foreground">
                Display name for your KeyForge instance.
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Setting up..." : "Complete Setup"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}