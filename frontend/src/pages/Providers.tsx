import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ShieldCheck, Plus, Trash2 } from "lucide-react"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { ProviderKey, TestKeyResult } from "@/types"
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

const PROVIDERS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "together", label: "Together AI" },
  { value: "gemini", label: "Google Gemini" },
  { value: "groq", label: "Groq" },
  { value: "mistral", label: "Mistral" },
  { value: "cohere", label: "Cohere" },
]

const EMPTY_FORM = { provider: "", alias: "", raw_key: "" }

export default function Providers() {
  const [keys, setKeys] = useState<ProviderKey[] | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ProviderKey | null>(null)

  const loadKeys = () =>
    api
      .get<ProviderKey[]>("/provider-keys")
      .then(setKeys)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load providers"))

  useEffect(() => {
    loadKeys()
  }, [])

  const setField = (field: keyof typeof EMPTY_FORM, value: string) =>
    setForm((f) => ({ ...f, [field]: value }))

  const handleTest = async () => {
    if (!form.provider || !form.raw_key) {
      setTestResult({ ok: false, message: "Select a provider and enter an API key first." })
      return
    }
    setTesting(true)
    setTestResult(null)
    try {
      const res = await api.post<TestKeyResult>("/provider-keys/test", {
        provider: form.provider,
        raw_key: form.raw_key,
      })
      setTestResult({ ok: res.success, message: res.message })
    } catch (e) {
      setTestResult({
        ok: false,
        message: e instanceof Error ? e.message : "Test failed",
      })
    } finally {
      setTesting(false)
    }
  }

  const handleCreate = async () => {
    setSubmitting(true)
    try {
      await api.post("/provider-keys", form)
      setCreateOpen(false)
      setForm(EMPTY_FORM)
      setTestResult(null)
      toast.success("Provider key saved")
      await loadKeys()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to add provider")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    await api.del(`/provider-keys/${pendingDelete.id}`)
    toast.success("Provider key removed")
    await loadKeys()
  }

  return (
    <div>
      <PageHeader
        title="Provider Keys"
        description="Manage underlying API credentials for upstream LLM providers."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" strokeWidth={2} />
            Add Provider
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {keys === null ? (
          <div className="space-y-3 p-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : keys.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No providers added yet"
            description="Add your first provider key to start routing requests to upstream LLMs."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Alias</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((k) => (
                <TableRow key={k.id}>
                  <TableCell className="font-medium capitalize">{k.provider}</TableCell>
                  <TableCell className="text-sm">{k.alias}</TableCell>
                  <TableCell>
                    {k.is_active ? (
                      <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning">
                        Disabled
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(k.created_at)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        title="Remove Provider"
                        onClick={() => setPendingDelete(k)}
                      >
                        <Trash2 className="size-4" strokeWidth={1.75} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) {
            setForm(EMPTY_FORM)
            setTestResult(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add provider key</DialogTitle>
            <DialogDescription>
              Your key is encrypted before storage and never exposed again.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label>Provider</Label>
              <select
                value={form.provider}
                onChange={(e) => setField("provider", e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
              >
                <option value="">Select provider...</option>
                {PROVIDERS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="provider-alias">Alias</Label>
              <Input
                id="provider-alias"
                placeholder="OpenAI Production"
                value={form.alias}
                onChange={(e) => setField("alias", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="raw-key">API key</Label>
              <div className="flex gap-2">
                <Input
                  id="raw-key"
                  type="password"
                  placeholder="sk-..."
                  autoComplete="off"
                  className="flex-1"
                  value={form.raw_key}
                  onChange={(e) => setField("raw_key", e.target.value)}
                />
                <Button variant="secondary" onClick={handleTest} disabled={testing}>
                  {testing ? "Testing..." : "Test Key"}
                </Button>
              </div>
              {testResult && (
                <p className={`text-xs ${testResult.ok ? "text-success" : "text-destructive"}`}>
                  {testResult.message}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={submitting || !form.provider || !form.alias.trim() || !form.raw_key}
            >
              {submitting ? "Saving..." : "Save Provider"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => { if (!open) setPendingDelete(null) }}
        title="Remove provider key?"
        description={`The ${pendingDelete?.provider ?? ""} key "${pendingDelete?.alias ?? ""}" will be removed. Routing that depends on it may break.`}
        confirmLabel="Remove Key"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}