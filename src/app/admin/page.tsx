import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Lock, ShieldAlert } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'

export default async function AdminDashboard() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login?message=Secure Admin Authentication Required')

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

    // STRICT SECURITY: Only admin role allowed
    if (profile?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4">
                <div className="bg-[var(--bg-surface)] p-8 rounded-2xl max-w-lg w-full text-center border border-[var(--border-subtle)] shadow-[var(--shadow-glass)]">
                    <div className="w-16 h-16 bg-[#FF375F]/12 flex items-center justify-center rounded-2xl mx-auto mb-5 border border-[#FF375F]/25">
                        <Lock className="w-8 h-8 text-[#FF375F]" />
                    </div>
                    <h1 className="text-2xl font-semibold mb-2 tracking-[-0.025em] text-[var(--text-primary)]">Access Denied</h1>
                    <p className="text-[var(--text-secondary)] mb-6 text-sm">
                        This route is locked to System Administrators. Your role is{' '}
                        <strong className="uppercase text-[var(--text-primary)]">{profile?.role || 'student'}</strong>.
                    </p>
                    <div className="bg-[var(--bg-canvas)] p-5 rounded-xl text-left border border-[var(--border-subtle)]">
                        <p className="text-[11px] text-[var(--text-secondary)] uppercase tracking-wider font-semibold mb-2.5 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4 text-[#FF9F0A]" /> Override Required
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">
                            Run this in your Supabase SQL Editor to grant admin access:
                        </p>
                        <div className="bg-[#0B0B0F] p-3.5 rounded-lg overflow-x-auto border border-white/10">
                            <code className="text-xs text-[#30D158] font-mono font-semibold whitespace-nowrap block">
                                UPDATE profiles SET role = &apos;admin&apos; WHERE id = &apos;{user.id}&apos;;
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // ── Parallel data fetching ─────────────────────────────────────────────
    const [
        { count: studentCount },
        { count: ownerCount },
        { count: roomCount },
        { count: libraryCount },
        { count: shopCount },
        { data: payments },
        { count: unlockCount, data: unlocks },
        { data: recentUsers },
        { data: recentRooms },
        { data: recentLibraries },
        { data: recentShops },
        { data: pendingRooms }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).in('role', ['student']),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'owner'),
        supabase.from('rooms').select('*', { count: 'exact', head: true }),
        supabase.from('libraries').select('*', { count: 'exact', head: true }),
        supabase.from('shops').select('*', { count: 'exact', head: true }),
        supabase.from('payments').select('*').eq('status', 'success').order('created_at', { ascending: false }),
        supabase.from('unlocked_contacts').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(2000),
        supabase.from('rooms').select('id, title, landmark, created_at, is_featured, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(30),
        supabase.from('libraries').select('id, title, landmark, created_at, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(20),
        supabase.from('shops').select('id, title, landmark, created_at, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(20),
        supabase.from('rooms').select('id, title, description, rent_monthly, security_deposit, room_type, tenant_type, address, landmark, amenities, images, owner_name, owner_phone, created_at, owner_id, profiles!owner_id(full_name, phone, email), referrer_profiles!owner_id(upi_id, phonepe_number, bank_account_name)').in('status', ['Pending', 'pending', 'Pending Review', 'pending_review']).order('created_at', { ascending: false })
    ])

    // Revenue calculations
    const paymentRevenue = payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
    const unlockRevenue = unlocks?.reduce((sum, u) => sum + (u.amount_paid || 9), 0) || 0
    const totalRevenue = paymentRevenue + unlockRevenue

    // Build unified transactions ledger
    const allTransactions = [
        ...(payments || []).map(p => ({
            id: p.id,
            amount: p.amount,
            type: p.payment_type || 'Host Subscription',
            user_id: p.user_id,
            user_name: 'Host',
            created_at: p.created_at,
            status: p.status,
            color: 'bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25'
        })),
        ...(unlocks || []).map(u => ({
            id: u.id,
            amount: u.amount_paid || 9,
            type: 'Contact Unlock',
            user_id: u.student_id,
            user_name: (recentUsers as any[])?.find(p => p.id === u.student_id)?.full_name || (u.profiles as any)?.full_name || 'Student',
            created_at: u.created_at,
            status: 'success',
            color: 'bg-[#30D158]/12 text-[#30D158] border border-[#30D158]/25'
        }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    // Build unified listings ledger
    const allListings = [
        ...(recentRooms || []).map(r => ({ ...r, type: 'Room' })),
        ...(recentLibraries || []).map(l => ({ ...l, type: 'Library' })),
        ...(recentShops || []).map(s => ({ ...s, type: 'Shop' }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    const stats = {
        studentCount: studentCount || 0,
        ownerCount: ownerCount || 0,
        roomCount: roomCount || 0,
        libraryCount: libraryCount || 0,
        shopCount: shopCount || 0,
        unlockCount: unlockCount || 0,
        totalRevenue,
        paymentRevenue,
        unlockRevenue,
        transactionCount: allTransactions.length
    }

    return (
        <AdminShell
            stats={stats}
            allTransactions={allTransactions}
            allListings={allListings}
            recentUsers={recentUsers || []}
            pendingRooms={(pendingRooms || []) as any[]}
            adminUser={{ email: user.email, id: user.id }}
        />
    )
}
