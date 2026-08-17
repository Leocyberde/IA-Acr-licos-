export type CustomerStatus = 'active' | 'inactive';

export interface CustomerMetrics {
  project_count: number;
  quote_count: number;
  accepted_quote_count: number;
  quoted_total: number;
  finalized_total: number;
  last_quote_at: string | null;
}

export interface Customer {
  id: string;
  legal_name: string;
  trade_name: string | null;
  tax_id: string | null;
  email: string | null;
  phone: string | null;
  relationship_started_on: string | null;
  status: CustomerStatus;
  commercial_notes: string | null;
  created_at: string;
  updated_at: string;
  metrics: CustomerMetrics;
}

export interface CustomerCreate {
  legal_name: string;
  trade_name?: string | null;
  tax_id?: string | null;
  email?: string | null;
  phone?: string | null;
  relationship_started_on?: string | null;
  commercial_notes?: string | null;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  default_material: string | null;
  default_thickness_mm: number | null;
  default_finish: string | null;
  default_complexity: string | null;
  default_unit_cost: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductCreate {
  sku: string;
  name: string;
  description?: string | null;
  default_material?: string | null;
  default_thickness_mm?: number | null;
  default_finish?: string | null;
  default_complexity?: string | null;
  default_unit_cost?: number | null;
  is_active?: boolean;
}

export type UrgencyLevel = 'low' | 'normal' | 'high' | 'urgent';

export interface Project {
  id: string;
  customer_id: string;
  customer_name?: string;
  name: string;
  description: string | null;
  requested_delivery_on: string | null;
  urgency: UrgencyLevel;
  delivery_address: string | null;
  status?: 'draft' | 'quoting' | 'approved' | 'in_production' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  customer_id: string;
  name: string;
  description?: string | null;
  requested_delivery_on?: string | null;
  urgency?: UrgencyLevel;
  delivery_address?: string | null;
}

export interface QuoteItem {
  id: string;
  product_id?: string | null;
  product_name: string;
  material: string;
  thickness_mm: number;
  width_mm: number;
  height_mm: number;
  depth_mm?: number;
  quantity: number;
  cut_length_m?: number;
  operations: string[]; // e.g. ["laser_cut", "thermoforming_dobra", "diamond_polish", "uv_print"]
  material_cost: number;
  processing_cost: number;
  labor_cost: number;
  total_base_cost: number;
  suggested_unit_price: number;
  final_unit_price: number;
}

export interface PricingExplanation {
  factor: string;
  impact_percent: number;
  impact_value: number;
  description: string;
}

export interface PricingPrediction {
  base_cost_total: number;
  suggested_price: number;
  price_range_min: number;
  price_range_ideal: number;
  price_range_max: number;
  estimated_margin_percent: number;
  confidence_score: number;
  model_version: string;
  explanations: PricingExplanation[];
}

export interface DecisionRecord {
  id: string;
  quote_id: string;
  suggested_price: number;
  final_price: number;
  variance_percent: number;
  reason_category: string;
  reason_notes: string | null;
  decided_by: string;
  decided_at: string;
}

export interface Quote {
  id: string;
  quote_number: string;
  customer_id: string;
  customer_name: string;
  project_id: string | null;
  project_name: string | null;
  items: QuoteItem[];
  total_base_cost: number;
  suggested_total: number;
  final_total: number;
  status: 'draft' | 'pending_decision' | 'accepted' | 'rejected' | 'revised';
  prediction?: PricingPrediction;
  decision?: DecisionRecord;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditEntry {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  details?: Record<string, any>;
  created_at: string;
}

export interface ModelMetrics {
  version: string;
  total_quotes_evaluated: number;
  adherence_rate: number; // percentage where final price within ±5% of suggestion
  average_margin: number;
  total_revenue_generated: number;
  accepted_rate: number;
  last_trained_at: string;
}
