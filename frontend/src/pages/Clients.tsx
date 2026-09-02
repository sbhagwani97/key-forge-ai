import { Briefcase } from "lucide-react"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"

export default function Clients() {
  return (
    <div>
      <PageHeader
        title="Client Namespaces"
        description="Manage isolated namespaces for external clients (Agency Mode)."
      />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <EmptyState
          icon={Briefcase}
          title="Client namespaces coming soon"
          description="Agency Mode client namespaces are not yet implemented. This feature will let you create isolated environments for each external client."
          cta={{ label: "Go to Virtual Keys", to: "/keys" }}
        />
      </div>
    </div>
  )
}