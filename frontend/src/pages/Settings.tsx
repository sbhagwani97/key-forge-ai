import { toast } from "sonner"
import { Check } from "lucide-react"
import { auth, instance } from "@/lib/api"
import type { User } from "@/types"
import PageHeader from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function Settings() {
  const user: User | null = auth.user()
  const instanceName = instance.name()

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your account and instance configuration."
      />

      <div className="max-w-2xl space-y-6">
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="pb-4 text-sm font-medium tracking-tight">Instance Configuration</h2>
          <div className="space-y-2">
            <Label htmlFor="instance-name">Instance name</Label>
            <Input
              id="instance-name"
              value={instanceName}
              readOnly
              className="text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">
              Managed during initial setup via environment variables.
            </p>
          </div>

          <div className="mt-6 space-y-2">
            <Label>Operating mode</Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-primary/50 bg-primary/5 p-4">
                <div className="flex items-center justify-between text-sm font-medium">
                  Org Mode
                  <Check className="size-4 text-success" strokeWidth={2} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Internal teams and groups
                </p>
              </div>
              <div className="rounded-lg border border-border p-4 opacity-60">
                <div className="text-sm font-medium">Agency Mode</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Isolated client namespaces
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="pb-4 text-sm font-medium tracking-tight">User Account</h2>
          <div className="space-y-2">
            <Label htmlFor="account-email">Email address</Label>
            <Input
              id="account-email"
              type="email"
              value={user?.email ?? ""}
              readOnly
              className="text-muted-foreground"
            />
          </div>
          <div className="mt-6 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Change password</div>
              <p className="text-xs text-muted-foreground">
                Update your login credentials.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => toast.info("Password changes are not available yet.")}
            >
              Update
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}