export interface Project {
  id: string;
  title_en: string;
  title_id: string;
  client?: string;
  slug?: string;
  skills: string[];
  description_en?: string;
  description_id?: string;
  goals_en?: string;
  goals_id?: string;
  image: string;
  gallery: string[];
  sort_order: number;
  is_featured: boolean;
  created_at?: string;
}

export interface Experience {
  id: string;
  year: string;
  title: string;
  company: string;
  type?: string;
  description_id: string;
  description_en?: string;
  sort_order: number;
  created_at?: string;
}

export interface Skill {
  id: string;
  name: string;
  icon?: string;
  category: string;
  sort_order: number;
  created_at?: string;
}

export interface Education {
  id: string;
  title_en: string;
  title_id: string;
  description_en: string;
  description_id: string;
  sort_order: number;
  created_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  is_read: boolean;
  created_at?: string;
}

export interface ProfileSettings {
  id: string;
  hero_welcome_id?: string;
  hero_welcome_en?: string;
  hero_role?: string;
  hero_desc_id?: string;
  hero_desc_en?: string;
  resume_url?: string;
  email?: string;
  phone?: string;
  updated_at?: string;
}
