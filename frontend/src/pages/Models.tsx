import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Cpu, Plus } from "lucide-react"
import { api } from "@/lib/api"
import type { LLMModel } from "@/types"
import PageHeader from "@/components/PageHeader"
import EmptyState from "@/components/EmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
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

const PROVIDERS = ["openai", "anthropic", "gemini", "together", "groq", "mistral", "cohere"]

const EMPTY_FORM = {
  id: "",
  display_name: "",
  provider: "openai",
  prompt_cost: "",
  completion_cost: "",
}

interface EditTarget {
  id: string
  display_name: string
  prompt: string
  completion: string
}

export default function Models() {
  const [models, setModels] = useState<LLMModel[] | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)

  const loadModels = () =>
    api
      .get<LLMModel[]>("/models")
      .then(setModels)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load models"))

  useEffect(() => {
    loadModels()
  }, [])

  const setField = (field: keyof typeof EMPTY_FORM, value: string) =>
    setForm((f) => ({ ...f, [field]: value }))

  const handleCreate = async () => {
    setSubmitting(true)
    try {
      await api.post("/models", {
        id: form.id,
        display_name: form.display_name,
        provider: form.provider,
        cost_per_1k_prompt_tokens: (parseFloat(form.prompt_cost) || 0) / 1000,
        cost_per_1k_completion_tokens: (parseFloat(form.completion_cost) || 0) / 1000,
      })
      setCreateOpen(false)
      setForm(EMPTY_FORM)
      toast.success("Model registered")
      await loadModels()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create model")
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggle = async (m: LLMModel, enabled: boolean) => {
    try {
      await api.patch(`/models/${m.id}`, { is_enabled: enabled })
      setModels((prev) =>
        prev ? prev.map((x) => (x.id === m.id ? { ...x, is_enabled: enabled } : x)) : prev
      )
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update model")
    }
  }

  const handleSaveCost = async () => {
    if (!editTarget) return
    setSavingEdit(true)
    try {
      const promptPerM = parseFloat(editTarget.prompt) || 0
      const completionPerM = parseFloat(editTarget.completion) || 0
      await api.patch(`/models/${editTarget.id}`, {
        cost_per_1k_prompt_tokens: promptPerM / 1000,
        cost_per_1k_completion_tokens: completionPerM / 1000,
      })
      toast.success("Model costs updated")
      setEditTarget(null)
      await loadModels()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update costs")
    } finally {
      setSavingEdit(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Model Registry"
        description="Manage which models are available for gateway routing and configure their pricing."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" strokeWidth={2} />
            Add Model
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {models === null ? (
          <div className="space-y-3 p-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : models.length === 0 ? (
          <EmptyState
            icon={Cpu}
            title="No models configured"
            description='Register your first model with "Add Model" to make it available for routing.'
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model Name</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead className="text-right">Prompt Cost (1M tokens)</TableHead>
                <TableHead className="text-right">Completion Cost (1M tokens)</TableHead>
                <TableHead>Enabled</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {models.map((m) => (
                <TableRow key={m.id} className={m.is_enabled ? "" : "opacity-60"}>
                  <TableCell className="font-mono text-sm">{m.display_name}</TableCell>
                  <TableCell className="text-sm capitalize">{m.provider}</TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">
                    ${(parseFloat(String(m.cost_per_1k_prompt_tokens)) * 1000).toFixed(4)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">
                    ${(parseFloat(String(m.cost_per_1k_completion_tokens)) * 1000).toFixed(4)}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={m.is_enabled}
                      onCheckedChange={(checked) => handleToggle(m, checked)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8"
                        onClick={() =>
                          setEditTarget({
                            id: m.id,
                            display_name: m.display_name,
                            prompt: (parseFloat(String(m.cost_per_1k_prompt_tokens)) * 1000).toFixed(4),
                            completion: (parseFloat(String(m.cost_per_1k_completion_tokens)) * 1000).toFixed(4),
                          })
                        }
                      >
                        Edit Cost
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
          if (!open) setForm(EMPTY_FORM)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add new model</DialogTitle>
            <DialogDescription>
              Register an upstream model ID and set its pricing for spend tracking.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label htmlFor="model-id">Model ID (upstream ID)</Label>
              <Input
                id="model-id"
                placeholder="gemini-1.5-flash-002"
                value={form.id}
                onChange={(e) => setField("id", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="display-name">Display name</Label>
              <Input
                id="display-name"
                placeholder="Gemini 1.5 Flash"
                value={form.display_name}
                onChange={(e) => setField("display_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Provider</Label>
              <select
                value={form.provider}
                onChange={(e) => setField("provider", e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prompt-cost">Prompt cost ($/1M tokens)</Label>
                <Input
                  id="prompt-cost"
                  type="number"
                  step="0.0001"
                  min="0"
                  value={form.prompt_cost}
                  onChange={(e) => setField("prompt_cost", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="completion-cost">Completion cost ($/1M tokens)</Label>
                <Input
                  id="completion-cost"
                  type="number"
                  step="0.0001"
                  min="0"
                  value={form.completion_cost}
                  onChange={(e) => setField("completion_cost", e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={submitting || !form.id.trim() || !form.display_name.trim()}
            >
              {submitting ? "Creating..." : "Create Model"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editTarget !== null} onOpenChange={(open) => { if (!open) setEditTarget(null) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit model costs</DialogTitle>
            <DialogDescription className="font-mono">
              {editTarget?.display_name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-prompt">Prompt cost ($/1M tokens)</Label>
              <Input
                id="edit-prompt"
                type="number"
                step="0.0001"
                min="0"
                value={editTarget?.prompt ?? ""}
                onChange={(e) =>
                  setEditTarget((t) => (t ? { ...t, prompt: e.target.value } : t))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-completion">Completion cost ($/1M tokens)</Label>
              <Input
                id="edit-completion"
                type="number"
                step="0.0001"
                min="0"
                value={editTarget?.completion ?? ""}
                onChange={(e) =>
                  setEditTarget((t) => (t ? { ...t, completion: e.target.value } : t))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditTarget(null)} disabled={savingEdit}>
              Cancel
            </Button>
            <Button onClick={handleSaveCost} disabled={savingEdit}>
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}