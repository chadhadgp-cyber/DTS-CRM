export interface Destination {
  id: number;
  name: string;
  country: string | null;
  description: string | null;
  image: string | null;
  best_season: string | null;
  min_duration_days: number | null;
  is_active: boolean;
  packages_count: number | null;
}
