// Admin has its own full-screen layout — bypass global Navbar/Footer
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="fixed inset-0 z-[60] overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            {children}
        </div>
    )
}
