import { useEffect, useState } from "react"
import { toast } from "sonner"
import { KeyRound, Plus, Trash2, Ban, TriangleAlert, Check } from "lucide-react"
import { api } from "@/lib/api"
import { formatCurrency, formatDate } from "@/lib/format"
import type { CreateKeyResponse, VirtualKey } from "@/types"
import PageHeader from "@/components/PageHeader"
import ConfirmDialog from "@/components/ConfirmDialog"
import EmptyState from "@/components/EmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const EMPTY_FORM = {
  alias: "",
  owner_type: "team",
  max_budget_usd: "",
  rate_limit_rpm: "",
  rate_limit_tpm: "",
}

export default function Keys() {
  const [keys, setKeys] = useState<VirtualKey[] | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [rawKeyOpen, setRawKeyOpen] = useState(false)
  const [rawKey, setRawKey] = useState("")
  const [copied, setCopied] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [confirm, setConfirm] = useState<{
    type: "revoke" | "delete"
    key: VirtualKey
  } | null>(null)

  const loadKeys = () =>
    api
      .get<VirtualKey[]>("/virtual-keys")
      .then(setKeys)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load keys"))

  useEffect(() => {
    loadKeys()
  }, [])

  const setField = (field: keyof typeof EMPTY_FORM, value: string) =>
    setForm((f) => ({ ...f, [field]: value }))

  const handleCreate = async () => {
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        alias: form.alias,
        owner_type: form.owner_type,
      }
      if (form.max_budget_usd) payload.max_budget_usd = parseFloat(form.max_budget_usd)
      if (form.rate_limit_rpm) payload.rate_limit_rpm = parseInt(form.rate_limit_rpm)
      if (form.rate_limit_tpm) payload.rate_limit_tpm = parseInt(form.rate_limit_tpm)

      const res = await api.post<CreateKeyResponse>("/virtual-keys", payload)
      setCreateOpen(false)
      setForm(EMPTY_FORM)
      setRawKey(res.raw_key)
      setCopied(false)
      setRawKeyOpen(true)
      await loadKeys()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create key")
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rawKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleConfirm = async () => {
    if (!confirm) return
    const id = confirm.key.id
    if (confirm.type === "revoke") {
      await api.patch(`/virtual-keys/${id}`, { is_active: false })
      toast.success(`Key "${confirm.key.alias}" revoked`)
    } else {
      await api.del(`/virtual-keys/${id}`)
      toast.success(`Key "${confirm.key.alias}" deleted`)
    }
    await loadKeys()
  }

  return (
    <div>
      <PageHeader
        title="Virtual Keys"
        description="Manage access tokens issued to your teams and clients."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" strokeWidth={2} />
            Create Key
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {keys === null ? (
          <div className="space-y-3 p-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : keys.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No virtual keys yet"
            description="Create your first key to start routing requests through the gateway."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alias</TableHead>
                <TableHead>Key Prefix</TableHead>
                <TableHead>Owner Type</TableHead>
                <TableHead>Limits</TableHead>
                <TableHead className="text-right">Spend</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((k) => {
                const limits = [
                  k.rate_limit_rpm ? `${k.rate_limit_rpm} RPM` : null,
                  k.rate_limit_tpm ? `${k.rate_limit_tpm} TPM` : null,
                ].filter(Boolean)
                return (
                  <TableRow key={k.id} className={k.is_active ? "" : "opacity-60"}>
                    <TableCell className="font-medium">{k.alias}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {k.key_prefix}...
                    </TableCell>
                    <TableCell className="text-sm capitalize">{k.owner_type}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {limits.length > 0 ? limits.join(" · ") : "Unlimited"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {formatCurrency(parseFloat(String(k.spent_usd || 0)))}
                    </TableCell>
                    <TableCell>
                      {k.is_active ? (
                        <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
                          Revoked
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(k.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {k.is_active && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-warning"
                            title="Revoke Key"
                            onClick={() => setConfirm({ type: "revoke", key: k })}
                          >
                            <Ban className="size-4" strokeWidth={1.75} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          title="Delete Key"
                          onClick={() => setConfirm({ type: "delete", key: k })}
                        >
                          <Trash2 className="size-4" strokeWidth={1.75} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create virtual key</DialogTitle>
            <DialogDescription>
              Issue a scoped access token for a team, user, or client.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label htmlFor="key-alias">Key name / alias</Label>
              <Input
                id="key-alias"
                placeholder="Marketing Prod Site"
                value={form.alias}
                onChange={(e) => setField("alias", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Owner type</Label>
                <select
                  value={form.owner_type}
                  onChange={(e) => setField("owner_type", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
                >
                  <option value="team">Team</option>
                  <option value="user">User</option>
                  <option value="client">Client (Agency Mode)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget cap (USD)</Label>
                <Input
                  id="budget"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Unlimited"
                  value={form.max_budget_usd}
                  onChange={(e) => setField("max_budget_usd", e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rpm">RPM limit</Label>
                <Input
                  id="rpm"
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={form.rate_limit_rpm}
                  onChange={(e) => setField("rate_limit_rpm", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tpm">TPM limit</Label>
                <Input
                  id="tpm"
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={form.rate_limit_tpm}
                  onChange={(e) => setField("rate_limit_tpm", e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={submitting || !form.alias.trim()}>
              {submitting ? "Generating..." : "Generate Key"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rawKeyOpen} onOpenChange={(open) => { if (!open) setRawKey("") }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-success">Key generated</DialogTitle>
          </DialogHeader>
          <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-3.5">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" strokeWidth={2} />
            <div>
              <p className="text-sm font-medium text-warning">
                This key will only be shown once
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Copy it now and store it securely. The raw key is never saved.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Input
              readOnly
              value={rawKey}
              className="font-mono text-success"
              autoFocus
              onFocus={(e) => e.target.select()}
            />
            <Button variant="secondary" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="size-4 text-success" />
                  Copied
                </>
              ) : (
                "Copy"
              )}
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setRawKeyOpen(false)}>I have copied it securely</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => { if (!open) setConfirm(null) }}
        title={confirm?.type === "delete" ? "Delete virtual key?" : "Revoke virtual key?"}
        description={
          confirm?.type === "delete"
            ? `"${confirm?.key.alias}" will be permanently removed. This cannot be undone.`
            : `"${confirm?.key.alias}" will no longer accept requests.`
        }
        confirmLabel={confirm?.type === "delete" ? "Delete Key" : "Revoke Key"}
        destructive={confirm?.type === "delete"}
        onConfirm={handleConfirm}
      />
    </div>
  )
}