import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "@/lib/api"
import { formatCost, formatCurrency, formatNumber, formatDateTime } from "@/lib/format"
import type { DashboardStats } from "@/types"
import PageHeader from "@/components/PageHeader"
import StatusBadge from "@/components/StatusBadge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STATS = [
  { key: "requests", label: "Total Requests", accent: false },
  { key: "failed", label: "Failed Requests", accent: true },
  { key: "tokens", label: "Tokens Processed", accent: false },
  { key: "spend", label: "Estimated Spend", accent: false },
  { key: "latency", label: "Avg. Latency", accent: false },
] as const

export default function Dashboard() {
  const [data, setData] = useState<DashboardStats | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    api
      .get<DashboardStats>("/dashboard")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
  }, [])

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {error}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3 xl:grid-cols-5">
          {STATS.map((s) => (
            <div key={s.key} className="bg-card p-6">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-8 w-20" />
            </div>
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  const failedRequests =
    data.total_requests > 0
      ? Math.round(data.total_requests * (data.error_rate / 100))
      : 0

  const stats: Record<(typeof STATS)[number]["key"], { value: string; sub?: string; danger?: boolean }> = {
    requests: { value: formatNumber(data.total_requests) },
    failed: {
      value: formatNumber(failedRequests),
      sub: `Error rate: ${data.error_rate.toFixed(1)}%`,
      danger: true,
    },
    tokens: { value: formatNumber(data.total_tokens) },
    spend: { value: formatCurrency(data.total_spend_usd) },
    latency: {
      value: `${Math.round(data.avg_latency_ms)}`,
      sub: "ms average",
    },
  }

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Gateway performance and usage across all keys."
      />

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3 xl:grid-cols-5">
        {STATS.map((s) => (
          <div key={s.key} className="bg-card p-6">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {s.label}
            </div>
            <div
              className={`mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
                stats[s.key].danger ? "text-destructive" : ""
              }`}
            >
              {stats[s.key].value}
              {s.key === "latency" && (
                <span className="ml-1 text-sm font-normal text-muted-foreground">ms</span>
              )}
            </div>
            {stats[s.key].sub && (
              <div className="mt-1.5 text-xs text-muted-foreground">{stats[s.key].sub}</div>
            )}
          </div>
        ))}
      </div>

      <Card className="mt-8 rounded-xl">
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base font-medium tracking-tight">
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Model / Provider</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Tokens</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recent_activity?.length > 0 ? (
                data.recent_activity.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(log.timestamp)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {log.model || "—"}{" "}
                      <span className="text-muted-foreground/60">({log.provider || "—"})</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge code={log.status_code} />
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {formatNumber(log.total_tokens || 0)}
                    </TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">
                      {formatCost(log.cost_usd)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-10 text-center text-sm text-muted-foreground"
                  >
                    No requests yet. Start routing requests through the gateway to see
                    activity here.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="border-t border-border py-3">
          <Link to="/logs" className="text-sm text-muted-foreground hover:text-foreground">
            View all logs →
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}