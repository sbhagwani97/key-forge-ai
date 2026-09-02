export interface User {
  id: string
  email: string
  full_name?: string
  role: string
  organization_id: string
}

export interface AuthResponse {
  access_token: string
  token_type?: string
  user: User
}

export interface VirtualKey {
  id: string
  alias: string
  key_prefix: string
  owner_type: "team" | "user" | "client"
  rate_limit_rpm?: number
  rate_limit_tpm?: number
  max_budget_usd?: number
  spent_usd?: number
  is_active: boolean
  created_at: string
}

export interface CreateKeyPayload {
  alias: string
  owner_type: string
  max_budget_usd?: number
  rate_limit_rpm?: number
  rate_limit_tpm?: number
}

export interface CreateKeyResponse extends VirtualKey {
  raw_key: string
}

export interface ProviderKey {
  id: string
  provider: string
  alias: string
  is_active: boolean
  created_at: string
}

export interface TestKeyResult {
  success: boolean
  message: string
}

export interface LLMModel {
  id: string
  display_name: string
  provider: string
  cost_per_1k_prompt_tokens: number
  cost_per_1k_completion_tokens: number
  is_enabled: boolean
}

export interface RequestLog {
  id: string
  timestamp: string
  virtual_key_id?: string
  model?: string
  provider?: string
  status_code: number
  total_tokens?: number
  latency_ms?: number
  cost_usd?: number
}

export interface DashboardStats {
  total_requests: number
  total_tokens: number
  total_spend_usd: number
  avg_latency_ms: number
  error_rate: number
  recent_activity: RequestLog[]
}