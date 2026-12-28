'use client'

import { useState } from 'react'
import { Mail, CheckCircle2, AlertTriangle, Loader2, Copy, Check, Database } from 'lucide-react'
import { updateNewListingEmailsSetting } from '@/app/admin/actions'
import { SITE_SETTINGS_SQL, type EmailSettingState } from '@/lib/site-settings-constants'

interface AdminSettingsPanelProps {
    initialEmailSetting: EmailSettingState
}

export default function AdminSettingsPanel({ initialEmailSetting }: AdminSettingsPanelProps) {
    const [enabled, setEnabled] = useState(initialEmailSetting.enabled)
    const [tableReady, setTableReady] = useState(initialEmailSetting.tableReady)
    const [updatedAt, setUpdatedAt] = useState<string | null>(initialEmailSetting.updatedAt)
    const [isSaving, setIsSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [copiedSql, setCopiedSql] = useState(false)

    const handleToggle = async () => {
        const nextValue = !enabled
        setIsSaving(true)
        setError('')
        setMessage('')

        try {
            const res = await updateNewListingEmailsSetting(nextValue)
            if (res.error) {
                setError(res.error)
                if (res.needsMigration) {
                    setTableReady(false)
                }
            } else {
                setEnabled(nextValue)
                setTableReady(true)
                setUpdatedAt(res.updatedAt || new Date().toISOString())
                setMessage(
                    nextValue
                        ? 'New listing email alerts to users are now ON.'
                        : 'New listing email alerts to users are now OFF.'
                )
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to save setting.')
        } finally {
            setIsSaving(false)
        }
    }

    const handleCopySql = async () => {
        try {
            await navigator.clipboard.writeText(SITE_SETTINGS_SQL)
            setCopiedSql(true)
            setTimeout(() => setCopiedSql(false), 2000)
        } catch {
            setError('Could not copy SQL automatically. Please select and copy it manually.')
        }
    }

    return (
        <div className="space-y-5 max-w-3xl">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] flex items-center justify-center shrink-0">
                            <Mail className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-[-0.01em]">
                                    New Listing Email Alerts (to Users)
                                </h3>
                                <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                                        enabled
                                            ? 'bg-[#30D158]/12 text-[#30D158] border-[#30D158]/25'
                                            : 'bg-[#FF375F]/12 text-[#FF375F] border-[#FF375F]/25'
                                    }`}
                                >
                                    {enabled ? 'ON' : 'OFF'}
                                </span>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                                Controls broadcast alert emails sent to subscribed users whenever a new room or property is published or approved (`/api/email/instant-alert` and `/api/email/room-alert`). Admin approval alerts and direct student inquiries stay active.
                            </p>
                            {updatedAt && (
                                <p className="text-[11px] text-[var(--text-secondary)] mt-2 tabular-nums">
                                    Last updated: {new Date(updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label="Toggle new listing email alerts to users"
                        disabled={isSaving}
                        onClick={handleToggle}
                        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F0A] disabled:opacity-50 ${
                            enabled
                                ? 'bg-[#30D158] border-[#30D158]'
                                : 'bg-[var(--bg-canvas)] border-[var(--border-strong)]'
                        }`}
                    >
                        {isSaving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto text-white" />
                        ) : (
                            <span
                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                    enabled ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        )}
                    </button>
                </div>

                {message && (
                    <div className="p-3 bg-[#30D158]/12 border border-[#30D158]/25 rounded-lg text-xs text-[#30D158] font-medium flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{message}</span>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-[#FF375F]/12 border border-[#FF375F]/25 rounded-lg text-xs text-[#FF375F] font-medium flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            {!tableReady && (
                <div className="bg-[var(--bg-surface)] border border-[#FF9F0A]/35 rounded-xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                            <Database className="w-4 h-4 text-[#FF9F0A] shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                                    One-time Supabase setup required to save settings
                                </h4>
                                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                    Run this SQL once in Supabase Dashboard → SQL Editor to create the <code className="font-mono text-[11px] text-[var(--text-primary)]">site_settings</code> table. Until then, new listing emails default to <strong>ON</strong>.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleCopySql}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A] transition-colors shrink-0"
                        >
                            {copiedSql ? <Check className="w-3.5 h-3.5 text-[#30D158]" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
                        </button>
                    </div>

                    <pre className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                        {SITE_SETTINGS_SQL}
                    </pre>
                </div>
            )}
        </div>
    )
}
