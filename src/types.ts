export type UserRole = 'admin' | 'agent';
export type View =
  | 'dashboard'
  | 'leads'
  | 'agents'
  | 'agent-detail'
  | 'analytics'
  | 'campaigns'
  | 'my-leads'
  | 'my-analytics'
  | 'lead-detail'
  | 'channels'
  | 'settings';

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'converted' | 'lost' | 'follow-up';
export type LeadPriority = 'high' | 'medium' | 'low';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  phone?: string;
}

export interface Lead {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  campaign: string;
  status: LeadStatus;
  priority: LeadPriority;
  score: number;
  value: string;
  assigned_to: number | null;
  assigned_to_name?: string;
  created_at: string;
  updated_at: string;
  call_count?: number;
}

export interface Campaign {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Note {
  id: number;
  lead_id: number;
  author_id: number;
  author_name: string;
  content: string;
  created_at: string;
}

export interface CallLog {
  id: number;
  lead_id: number;
  agent_id: number;
  agent_name?: string;
  lead_name?: string;
  lead_company?: string;
  duration_secs: number;
  outcome: string;
  notes: string;
  called_at: string;
}

export interface Agent {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
  phone: string;
  is_active: number;
  created_at: string;
  calls_today: number;
  calls_this_month: number;
  total_leads: number;
  conversions: number;
  calls_target: number;
  conversions_target: number;
}

export interface AgentStats {
  agent: AuthUser & { is_active: number; created_at: string };
  monthlyStats: { month: string; total_calls: number; conversions: number; avg_duration: number }[];
  leadStats: { status: string; count: number }[];
  recentCalls: CallLog[];
  target: { calls_target: number; conversions_target: number };
}

export interface Metric {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
  sub?: string;
}
