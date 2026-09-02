import { Badge } from "@/components/ui/badge"

export default function StatusBadge({ code, detailed = false }: { code: number; detailed?: boolean }) {
  if (code >= 200 && code < 300) {
    return (
      <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
        {code}{detailed ? " OK" : ""}
      </Badge>
    )
  }
  if (code === 429) {
    return (
      <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning">
        {code}{detailed ? " Rate Limit" : ""}
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
      {code}{detailed ? " Error" : ""}
    </Badge>
  )
}