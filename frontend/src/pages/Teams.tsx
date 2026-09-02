import { Users } from "lucide-react"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"

export default function Teams() {
  return (
    <div>
      <PageHeader
        title="Teams"
        description="Organize users and assign granular virtual keys to groups."
      />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <EmptyState
          icon={Users}
          title="Team management coming soon"
          description={
            <>
              Team management is not yet implemented. For now, use virtual keys with{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                owner_type = team
              </code>{" "}
              to organize access by group.
            </>
          }
          cta={{ label: "Go to Virtual Keys", to: "/keys" }}
        />
      </div>
    </div>
  )
}