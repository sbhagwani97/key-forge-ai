import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react"
import { api } from "@/lib/api"
import { formatCost, formatNumber, formatDateTime } from "@/lib/format"
import type { RequestLog } from "@/types"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"
import StatusBadge from "@/components/StatusBadge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const PAGE_SIZE = 50

export default function Logs() {
  const [logs, setLogs] = useState<RequestLog[] | null>(null)
  const [offset, setOffset] = useState(0)

  const fetchLogs = (newOffset: number) => {
    setLogs(null)
    setOffset(newOffset)
    api
      .get<RequestLog[]>(`/logs?limit=${PAGE_SIZE}&offset=${newOffset}`)
      .then(setLogs)
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load logs")
      )
  }

  useEffect(() => {
    api
      .get<RequestLog[]>(`/logs?limit=${PAGE_SIZE}&offset=0`)
      .then(setLogs)
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load logs")
      )
  }, [])

  const loading = logs === null

  return (
    <div>
      <PageHeader
        title="Request Logs"
        description="Audit trail of all requests routed through the gateway."
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="space-y-3 p-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title={offset === 0 ? "No logs yet" : "No more logs"}
            description={
              offset === 0
                ? "Requests routed through the gateway will appear here as they happen."
                : "You have reached the end of the log history."
            }
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Virtual Key</TableHead>
                  <TableHead>Model / Provider</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Tokens</TableHead>
                  <TableHead className="text-right">Latency</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(log.timestamp)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {log.virtual_key_id ? log.virtual_key_id.slice(0, 8) + "..." : "—"}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {log.model || "—"}{" "}
                      <span className="text-muted-foreground/60">({log.provider || "—"})</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge code={log.status_code} detailed />
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {formatNumber(log.total_tokens || 0)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums text-muted-foreground">
                      {log.latency_ms != null ? `${log.latency_ms}ms` : "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {formatCost(log.cost_usd)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
              <div>
                Showing {offset + 1}–{offset + logs.length}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={offset === 0 || loading}
                  onClick={() => fetchLogs(Math.max(0, offset - PAGE_SIZE))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={logs.length < PAGE_SIZE || loading}
                  onClick={() => fetchLogs(offset + PAGE_SIZE)}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}