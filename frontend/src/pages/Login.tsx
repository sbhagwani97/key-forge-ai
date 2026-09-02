import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Key } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, auth } from "@/lib/api"
import type { AuthResponse } from "@/types"

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    api
      .get<{ setup_completed: boolean }>("/auth/setup-status")
      .then((res) => {
        if (!res.setup_completed) navigate("/signup", { replace: true })
      })
      .catch(() => {})
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await api.post<AuthResponse>("/auth/login", { email, password })
      if (res.access_token) {
        auth.save(res.access_token, res.user)
        navigate("/dashboard", { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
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
            One endpoint for every model.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Route requests to OpenAI, Anthropic, Gemini and more through a single
            gateway. Issue virtual keys, cap budgets, and track every token.
          </p>
        </div>

        <div className="relative font-mono text-xs text-muted-foreground">
          POST /v1/chat/completions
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

          <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in to manage your LLM gateway.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Complete setup
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}