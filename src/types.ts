export interface City {
  id: string;
  name_en: string;
  name_hi: string;
  slug: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type EditionStatus = "published" | "draft";

export interface Edition {
  id: string;
  city_id: string;
  city_name_en: string;
  city_slug: string;
  edition_date: string; // ISO date "YYYY-MM-DD"
  label: string | null;
  pdf_url: string;
  pdf_storage_path: string;
  thumbnail_url: string | null;
  thumbnail_storage_path: string | null;
  page_count: number;
  file_size_bytes: number;
  status: EditionStatus;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  tagline: string;
  owner_name: string | null;
  phone: string | null;
  landline: string | null;
  email: string | null;
  address: string | null;
  social_facebook: string | null;
  social_twitter: string | null;
  social_whatsapp: string | null;
  social_instagram: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
