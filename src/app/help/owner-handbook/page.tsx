import Link from 'next/link'
import { Camera, FileText, Users, Lightbulb, ArrowLeft } from 'lucide-react'

export default function OwnerHandbookPage() {
    return (
        <div className="bg-white min-h-screen pb-24 pt-32">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <Link href="/help" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium mb-8">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Help & Support
                </Link>

                <h1 className="text-4xl font-black text-gray-900 mb-6 font-lobster">Owner Handbook: Manage Like a Pro</h1>
                <p className="text-xl text-gray-600 mb-12">
                    Everything you need to know about listing your property, finding great tenants, and managing your bookings on Kanelijo.
                </p>

                <div className="space-y-12">
                    {/* Great Photos */}
                    <section className="bg-orange-50 p-8 rounded-3xl border border-orange-100">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
                                <Camera className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Taking Great Photos</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="font-bold text-orange-800">Do's:</h3>
                                <ul className="space-y-2 text-sm text-gray-700">
                                    <li>• Use natural daylighting (open windows)</li>
                                    <li>• Clear all clutter from the room</li>
                                    <li>• Take photos from the corners for scale</li>
                                    <li>• Highlight amenities like desk or AC</li>
                                </ul>
                            </div>
                            <div className="space-y-4">
                                <h3 className="font-bold text-orange-800">Don'ts:</h3>
                                <ul className="space-y-2 text-sm text-gray-700">
                                    <li>• Use dark or blurry images</li>
                                    <li>• Include people or laundry in photos</li>
                                    <li>• Use old or outdated photos</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* Writing Descriptions */}
                    <section className="p-8 rounded-3xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center">
                                <FileText className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Winning Descriptions</h2>
                        </div>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                            A good description tells the tenant exactly what to expect. Mention:
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {['Proximity to College', 'Wifi Speed', 'Meal Policy', 'Laundry Availability', 'Security Deposit', 'Guest Rules'].map(tag => (
                                <span key={tag} className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-medium text-gray-700">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Managing Tenants */}
                    <section className="p-8 rounded-3xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
                                <Users className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Tenant Management</h2>
                        </div>
                        <ul className="space-y-6">
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex-shrink-0 flex items-center justify-center font-bold text-green-600">1</div>
                                <div>
                                    <h4 className="font-bold">Clear Rules</h4>
                                    <p className="text-sm text-gray-600">Set clear expectations about smoking, pets, and visitors from day one.</p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex-shrink-0 flex items-center justify-center font-bold text-green-600">2</div>
                                <div>
                                    <h4 className="font-bold">Written Agreements</h4>
                                    <p className="text-sm text-gray-600">Always use a rental agreement to protect both yourself and the tenant.</p>
                                </div>
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    )
}
