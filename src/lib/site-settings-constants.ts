export const NEW_LISTING_EMAILS_KEY = 'new_listing_emails_enabled'
export const DEFAULT_NEW_LISTING_EMAILS_ENABLED = true

export const SITE_SETTINGS_SQL = `CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

INSERT INTO public.site_settings (key, value)
VALUES ('new_listing_emails_enabled', '{"enabled": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;`

export interface EmailSettingState {
    enabled: boolean
    tableReady: boolean
    updatedAt: string | null
}
