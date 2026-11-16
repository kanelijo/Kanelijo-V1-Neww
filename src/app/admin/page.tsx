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
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
                <div className="bg-[#111] p-8 rounded-3xl max-w-lg w-full text-center border border-red-900/40 shadow-2xl">
                    <div className="w-20 h-20 bg-red-900/20 flex items-center justify-center rounded-3xl mx-auto mb-6 border border-red-900/30">
                        <Lock className="w-10 h-10 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-black mb-2 tracking-tight text-white">Access Denied</h1>
                    <p className="text-[#666] mb-8 font-medium">
                        This route is locked to System Administrators. Your role is{' '}
                        <strong className="uppercase text-white">{profile?.role || 'student'}</strong>.
                    </p>
                    <div className="bg-[#1a1a1a] p-6 rounded-2xl text-left border border-[#2a2a2a]">
                        <p className="text-xs text-[#555] uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" /> Override Required
                        </p>
                        <p className="text-sm text-[#666] mb-4 font-medium leading-relaxed">
                            Run this in your Supabase SQL Editor to grant admin access:
                        </p>
                        <div className="bg-[#0a0a0a] p-4 rounded-xl overflow-x-auto border border-[#2a2a2a]">
                            <code className="text-xs text-green-400 font-mono font-bold whitespace-nowrap block">
                                UPDATE profiles SET role = 'admin' WHERE id = '{user.id}';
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
            color: 'bg-blue-500/20 text-blue-300'
        })),
        ...(unlocks || []).map(u => ({
            id: u.id,
            amount: u.amount_paid || 9,
            type: 'Contact Unlock',
            user_id: u.student_id,
            user_name: (recentUsers as any[])?.find(p => p.id === u.student_id)?.full_name || (u.profiles as any)?.full_name || 'Student',
            created_at: u.created_at,
            status: 'success',
            color: 'bg-green-500/20 text-green-300'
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
