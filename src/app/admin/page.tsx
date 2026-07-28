import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { IndianRupee, Users, Home, BookOpen, ShoppingBag, ShieldAlert, Activity, CreditCard, Lock, ExternalLink, Database, Globe, Flame, CheckCircle2 } from 'lucide-react'
import DeleteUserButton from '@/components/admin/DeleteUserButton'
import DeleteEntityButton from '@/components/admin/DeleteEntityButton'
import GenerateCodeButton from '@/components/admin/GenerateCodeButton'
import ToggleFeaturedButton from '@/components/admin/ToggleFeaturedButton'
import AdminRoomApproval from '@/components/admin/AdminRoomApproval'
import AdminWithdrawalApproval from '@/components/admin/AdminWithdrawalApproval'

export default async function AdminDashboard() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login?message=Secure Admin Authentication Required')

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

    // STRICT SECURITY: Only Founder/Admin allowed
    if (profile?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-3xl max-w-lg w-full text-center shadow-2xl border border-red-100">
                    <div className="w-20 h-20 bg-red-50 flex items-center justify-center rounded-3xl mx-auto mb-6">
                        <Lock className="w-10 h-10 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-black mb-2 tracking-tight">Access Denied</h1>
                    <p className="text-gray-500 mb-8 font-medium">This route is strictly locked to Founders and System Administrators. Your current role is <strong className="uppercase text-black">{profile?.role || 'student'}</strong>.</p>
                    
                    <div className="bg-gray-50 p-6 rounded-2xl text-left border border-gray-200 shadow-inner">
                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" /> System Admin Override Required
                        </p>
                        <p className="text-sm text-gray-600 mb-4 font-medium leading-relaxed">As the developer, you can grant yourself God-Mode access. Please execute this precise SQL query inside your Supabase SQL Editor:</p>
                        
                        <div className="bg-gray-900 p-4 rounded-xl overflow-x-auto">
                            <code className="text-xs text-green-400 font-mono font-bold whitespace-nowrap block">
                                UPDATE profiles SET role = 'admin' WHERE id = '{user.id}';
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // GOD MODE - Fetch all overarching ecosystem stats mathematically in parallel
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
        { data: pendingRooms },
        { data: pendingWithdrawals }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).in('role', ['student']), 
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'owner'),
        supabase.from('rooms').select('*', { count: 'exact', head: true }),
        supabase.from('libraries').select('*', { count: 'exact', head: true }),
        supabase.from('shops').select('*', { count: 'exact', head: true }),
        supabase.from('payments').select('*').eq('status', 'success').order('created_at', { ascending: false }),
        supabase.from('unlocked_contacts').select('*, profiles!student_id(full_name)', { count: 'exact' }).order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(2000),
        supabase.from('rooms').select('id, title, landmark, created_at, is_featured, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(20),
        supabase.from('libraries').select('id, title, landmark, created_at, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(20),
        supabase.from('shops').select('id, title, landmark, created_at, profiles!owner_id(full_name)').order('created_at', { ascending: false }).limit(20),
        supabase.from('rooms').select('id, title, description, rent_monthly, security_deposit, room_type, tenant_type, address, landmark, amenities, images, created_at, owner_id, profiles!owner_id(full_name, phone, email)').eq('status', 'Pending').order('created_at', { ascending: false }),
        supabase.from('wallet_transactions').select('id, amount, created_at, user_id, profiles!user_id(full_name, email, phone), referrer_profiles!user_id(upi_id, phonepe_number, bank_account_name)').eq('type', 'withdrawal').eq('status', 'pending').order('created_at', { ascending: false })
    ])

    // Calculate total incoming UPI revenue in Rupees
    const paymentRevenue = payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
    const unlockRevenue = unlocks?.reduce((sum, u) => sum + (u.amount_paid || 9), 0) || 0
    const totalRevenue = paymentRevenue + unlockRevenue

    // Generate Unified Ledger
    const allTransactions = [
        ...(payments || []).map(p => ({
            id: p.id,
            amount: p.amount,
            type: p.payment_type || 'Host Subscription',
            user_id: p.user_id,
            user_name: 'Host',
            created_at: p.created_at,
            status: p.status,
            color: 'bg-blue-100 text-blue-700'
        })),
        ...(unlocks || []).map(u => ({
            id: u.id,
            amount: u.amount_paid || 9,
            type: 'Contact Unlock',
            user_id: u.student_id,
            user_name: (u.profiles as any)?.full_name || 'Student',
            created_at: u.created_at,
            status: 'success',
            color: 'bg-green-100 text-green-700'
        }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    // Generate Unified Listings Ledger
    const allListings = [
        ...(recentRooms || []).map(r => ({ ...r, type: 'Room', color: 'bg-green-100 text-green-700' })),
        ...(recentLibraries || []).map(l => ({ ...l, type: 'Library', color: 'bg-purple-100 text-purple-700' })),
        ...(recentShops || []).map(s => ({ ...s, type: 'Shop', color: 'bg-orange-100 text-orange-700' }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <Activity className="w-10 h-10 text-blue-600" /> Command Center
                        </h1>
                        <p className="text-gray-500 mt-2 font-medium">Founder God-Mode Analytics Dashboard</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <a 
                            href="https://vercel.com/kanelijo/kanelijo-v1-neww/analytics"
                            target="_blank"
                            rel="noopener noreferrer" 
                            className="bg-black hover:bg-gray-800 text-white font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <Globe className="w-4 h-4" /> Live Traffic
                        </a>
                        <div className="bg-blue-50 border border-blue-100 px-4 py-2.5 rounded-xl text-blue-700 font-bold text-sm shadow-sm hidden sm:block">
                            v1.0.0 Production Alpha
                        </div>
                    </div>
                </div>

                {/* Revenue Card Hero */}
                <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-black rounded-[2rem] p-8 sm:p-12 text-white shadow-2xl mb-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                        <IndianRupee className="w-64 h-64 -mt-10 -mr-10 transform rotate-12" />
                    </div>
                    
                    <div className="relative z-10">
                        <p className="text-gray-400 font-bold tracking-widest uppercase text-xs sm:text-sm mb-3">Total Lifetime Verified Revenue</p>
                        <h2 className="text-6xl sm:text-8xl font-black flex items-center gap-1 tracking-tighter">
                            <IndianRupee className="w-12 h-12 sm:w-20 sm:h-20 opacity-80" /> {totalRevenue.toLocaleString()}
                        </h2>
                        <div className="mt-8 flex gap-4">
                            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/5">
                                <span className="text-gray-400 text-xs uppercase tracking-wider font-bold block mb-1">Total Transactions</span>
                                <span className="text-xl font-bold">{allTransactions.length}</span>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/5 hidden sm:block">
                                <span className="text-gray-400 text-xs uppercase tracking-wider font-bold block mb-1">Unlocks Revenue</span>
                                <span className="text-xl font-bold">₹{unlockRevenue}</span>
                            </div>
                        </div>
                    </div>
                </div>

                 {/* Key Metrics Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mb-8">
                    <StatCard title="Active Students" value={studentCount || 0} icon={<Users className="w-7 h-7 text-blue-500" />} />
                    <StatCard title="Verified Owners" value={ownerCount || 0} icon={<ShieldAlert className="w-7 h-7 text-orange-500" />} />
                    <StatCard title="Listed Rooms" value={roomCount || 0} icon={<Home className="w-7 h-7 text-green-500" />} />
                    <StatCard title="Total Unlocks" subtitle="₹9 Student Contact Sales" value={unlockCount || 0} icon={<Activity className="w-7 h-7 text-pink-500" />} />
                    <StatCard title="Ecosystem Entities" subtitle="(Shops + Libraries)" value={(libraryCount || 0) + (shopCount || 0)} icon={<ShoppingBag className="w-7 h-7 text-purple-500" />} />
                 </div>

                 {/* Pending Withdrawal / Payout Requests */}
                 <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-green-200 mb-8">
                     <h3 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight text-gray-900">
                         <CreditCard className="w-6 h-6 text-green-600" /> Pending Payout Requests ({pendingWithdrawals?.length || 0})
                     </h3>
                     
                     {pendingWithdrawals && pendingWithdrawals.length > 0 ? (
                         <div className="space-y-4">
                             {pendingWithdrawals.map((tx) => (
                                 <AdminWithdrawalApproval key={tx.id} transaction={tx as any} />
                             ))}
                         </div>
                     ) : (
                         <div className="text-center py-10 bg-green-50/50 rounded-2xl border border-dashed border-green-100">
                             <CheckCircle2 className="w-10 h-10 text-green-200 mx-auto mb-3" />
                             <p className="text-green-700 font-bold">No pending withdrawal requests.</p>
                         </div>
                     )}
                 </div>

                 {/* Pending Referrer Listings */}
                 <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-orange-200 mb-8">
                     <h3 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight text-gray-900">
                         <ShieldAlert className="w-6 h-6 text-orange-500" /> Pending Referrer Listings ({pendingRooms?.length || 0})
                     </h3>
                     
                     {pendingRooms && pendingRooms.length > 0 ? (
                         <div className="space-y-4">
                             {pendingRooms.map((room) => (
                                 <AdminRoomApproval key={room.id} room={room as any} />
                             ))}
                         </div>
                     ) : (
                         <div className="text-center py-10 bg-orange-50/50 rounded-2xl border border-dashed border-orange-100">
                             <CheckCircle2 className="w-10 h-10 text-orange-200 mx-auto mb-3" />
                             <p className="text-orange-600 font-bold">All caught up! No pending room verifications.</p>
                         </div>
                     )}
                 </div>

                 {/* Financial Ledger Table */}
                <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight">
                        <CreditCard className="w-6 h-6 text-gray-400" /> Recent Network Transactions
                    </h3>
                    
                    {allTransactions && allTransactions.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Amount</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Type</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">User</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Date</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allTransactions.slice(0, 15).map((p, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 font-black text-gray-900 flex items-center gap-1">
                                                <IndianRupee className="w-4 h-4 text-gray-400" /> {p.amount}
                                            </td>
                                            <td className="py-4">
                                                <span className={`${p.color} px-3 py-1 text-xs font-bold rounded-lg uppercase tracking-wider`}>
                                                    {p.type}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm font-bold text-gray-700">
                                                {p.user_name}
                                                <span className="block text-xs font-mono text-gray-400 font-normal">
                                                    {p.user_id?.substring(0, 8)}...
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm text-gray-500 font-medium whitespace-nowrap">
                                                {new Date(p.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="py-4 text-right">
                                                <span className="bg-green-100 text-green-700 px-3 py-1 text-xs font-black rounded-full uppercase tracking-widest inline-flex items-center gap-1">
                                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                                    {p.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500 font-medium">No financial transactions detected in the Supabase Ledger.</p>
                        </div>
                    )}
                </div>

                {/* Live Output Log - Listings */}
                <div className="mt-8 bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight">
                        <Database className="w-6 h-6 text-gray-400" /> Live Network Listings
                    </h3>
                    
                    {allListings && allListings.length > 0 ? (
                        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-white shadow-sm z-10">
                                    <tr className="border-b border-gray-100">
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Property Name</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Category</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Owner</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Location</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-right">Published</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-center">Featured</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allListings.map((entity, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 font-bold text-gray-900">
                                                {entity.title}
                                            </td>
                                            <td className="py-4">
                                                <span className={`${entity.color} px-3 py-1 text-xs font-bold rounded-lg uppercase tracking-wider`}>
                                                    {entity.type}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm font-bold text-gray-700">
                                                {(entity.profiles as any)?.full_name || 'Anonymous'}
                                            </td>
                                            <td className="py-4 text-sm text-gray-500 font-medium">
                                                {entity.landmark || 'Not specified'}
                                            </td>
                                            <td className="py-4 text-right text-sm text-gray-500 font-medium whitespace-nowrap">
                                                {new Date(entity.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="py-4 text-center">
                                                {entity.type === 'Room' && (
                                                    <ToggleFeaturedButton roomId={entity.id} initialFeatured={!!(entity as any).is_featured} />
                                                )}
                                            </td>
                                            <td className="py-4 text-right flex items-center justify-end gap-1">
                                                {entity.type === 'Room' && (
                                                    <GenerateCodeButton roomId={entity.id} />
                                                )}
                                                <DeleteEntityButton 
                                                    entityId={entity.id} 
                                                    entityName={entity.title} 
                                                    table={entity.type === 'Room' ? 'rooms' : entity.type === 'Library' ? 'libraries' : 'shops'} 
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500 font-medium">No properties listed yet.</p>
                    )}
                </div>

                {/* All Users Realtime Watcher */}
                <div className="mt-8 bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 mb-12">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight">
                        <Users className="w-6 h-6 text-gray-400" /> Full User Directory ({recentUsers?.length})
                    </h3>
                    
                    {recentUsers && recentUsers.length > 0 ? (
                        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-white shadow-sm z-10">
                                    <tr className="border-b border-gray-100">
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Name</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Role</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase">Phone</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-right">Joined</th>
                                        <th className="py-4 font-bold text-gray-400 text-xs tracking-wider uppercase text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentUsers.map((u, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 font-bold text-gray-900 pr-4">
                                                {u.full_name || 'Anonymous User'}
                                                <span className="block text-xs font-mono text-gray-400 font-normal mt-0.5">
                                                    {u.email || 'No email available'}
                                                </span>
                                            </td>
                                            <td className="py-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                                                    u.role === 'owner' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                    {u.role || 'student'}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm font-mono text-gray-500">
                                                {u.phone || 'No Phone'}
                                            </td>
                                            <td className="py-4 text-right text-sm text-gray-500 font-medium whitespace-nowrap">
                                                {new Date(u.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="py-4 text-right flex justify-end">
                                                {u.role !== 'admin' && (
                                                    <DeleteUserButton userId={u.id} userName={u.full_name || 'User'} />
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500 font-medium">No users found.</p>
                    )}
                </div>

            </div>
        </div>
    )
}

function StatCard({ title, subtitle, value, icon }: { title: string, subtitle?: string, value: number, icon: any }) {
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-5 hover:border-gray-300 transition-colors group cursor-default">
            <div className="bg-gray-50 group-hover:bg-gray-100 transition-colors p-4 rounded-2xl shrink-0">
                {icon}
            </div>
            <div>
                <p className="text-gray-500 text-sm font-bold tracking-tight">{title}</p>
                {subtitle && <p className="text-gray-400 text-xs font-medium">{subtitle}</p>}
                <p className="text-3xl font-black text-gray-900 mt-1">{value.toLocaleString()}</p>
            </div>
        </div>
    )
}
