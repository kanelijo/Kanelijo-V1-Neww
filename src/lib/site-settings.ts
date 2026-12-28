import { createAdminClient } from '@/utils/supabase/admin'
import {
    NEW_LISTING_EMAILS_KEY,
    DEFAULT_NEW_LISTING_EMAILS_ENABLED,
    SITE_SETTINGS_SQL,
    type EmailSettingState,
} from './site-settings-constants'

export {
    NEW_LISTING_EMAILS_KEY,
    DEFAULT_NEW_LISTING_EMAILS_ENABLED,
    SITE_SETTINGS_SQL,
    type EmailSettingState,
}

export function isMissingSiteSettingsTableError(error: any): boolean {
    if (!error) return false
    const code = String(error.code || '')
    const msg = String(error.message || '').toLowerCase()
    return (
        code === '42P01' ||
        code === 'PGRST205' ||
        msg.includes('could not find the table') ||
        msg.includes('does not exist')
    )
}

export async function getNewListingEmailsSetting(): Promise<EmailSettingState> {
    try {
        const admin = createAdminClient()
        const { data, error } = await admin
            .from('site_settings')
            .select('value, updated_at')
            .eq('key', NEW_LISTING_EMAILS_KEY)
            .maybeSingle()

        if (error) {
            if (isMissingSiteSettingsTableError(error)) {
                return {
                    enabled: DEFAULT_NEW_LISTING_EMAILS_ENABLED,
                    tableReady: false,
                    updatedAt: null,
                }
            }
            console.error('[site-settings] Failed to read setting:', error)
            return {
                enabled: DEFAULT_NEW_LISTING_EMAILS_ENABLED,
                tableReady: true,
                updatedAt: null,
            }
        }

        if (!data) {
            return {
                enabled: DEFAULT_NEW_LISTING_EMAILS_ENABLED,
                tableReady: true,
                updatedAt: null,
            }
        }

        const raw = data.value as any
        const enabled = typeof raw === 'boolean' ? raw : raw?.enabled !== false
        return {
            enabled,
            tableReady: true,
            updatedAt: data.updated_at || null,
        }
    } catch (err) {
        console.error('[site-settings] Unexpected read error:', err)
        return {
            enabled: DEFAULT_NEW_LISTING_EMAILS_ENABLED,
            tableReady: false,
            updatedAt: null,
        }
    }
}

export async function isNewListingEmailsEnabled(): Promise<boolean> {
    const state = await getNewListingEmailsSetting()
    return state.enabled
}
