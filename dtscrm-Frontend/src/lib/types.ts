export interface Paginated<T> {
  current_page: number;
  data: T[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  links: { url: string | null; label: string; page: number | null; active: boolean }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface ApiAgence {
  id: number;
  name: string;
  code: string;
  legal_name: string | null;
  registration_number: string | null;
  tva_number: string | null;
  tva_rate: string | null;
  currency: string | null;
  logo: string | null;
  quote_prefix: string | null;
  quote_counter: number | null;
  invoice_prefix: string | null;
  invoice_counter: number | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  users_count?: number;
  created_at: string;
}

export interface ApiUserAgence {
  id: number;
  name: string;
  code: string;
}

export type UserRole = "superadmin" | "admin" | "manager" | "agent" | "readonly";

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  role_label: string;
  agence_id: number;
  agence: ApiUserAgence | null;
  created_at: string;
}

export interface LoginResponse {
  message: string;
  user: ApiUser;
  token: string;
}

export interface ApiActivityLog {
  id: number;
  action: string;
  description: string;
  causer: { id: number; name: string; role: UserRole } | null;
  created_at: string;
}
