import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react'

export default function ContactPage() {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-32">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-6">
                        Get in Touch
                    </h1>
                    <p className="text-xl text-gray-600">
                        Have a question about a property, or need help managing your listings? Our team is here to assist you.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Contact Info Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Contact Details</h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Main Email</p>
                                        <a href="mailto:kannelijo@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors">kannelijo@gmail.com</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <Mail className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Team Support</p>
                                        <a href="mailto:onlyteam43@gmail.com" className="text-gray-600 hover:text-[#E83A30] transition-colors">onlyteam43@gmail.com</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                                        <MessageCircle className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">WhatsApp</p>
                                        <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-green-600 transition-colors">+91 91799 60232</a>
                                        <p className="text-xs text-gray-400 mt-1">Usually replies within hours</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <Phone className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Phone</p>
                                        <a href="tel:+919179960232" className="text-gray-600 hover:text-blue-600 transition-colors">+91 91799 60232</a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-5 h-5 text-[#E83A30]" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">Address</p>
                                        <p className="text-gray-600">Kanelijo<br />Sehore, Madhya Pradesh<br />466115</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-lg border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8">Send us a message</h2>

                            <form className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                                        <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors" placeholder="Rahul" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                                        <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors" placeholder="Sharma" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                    <input type="email" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors" placeholder="rahul@example.com" />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                                    <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors">
                                        <option>General Inquiry</option>
                                        <option>Report a Property or User</option>
                                        <option>Listing Help</option>
                                        <option>Join the Team</option>
                                        <option>Feature Request</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                                    <textarea rows={5} className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none" placeholder="How can we help you?" />
                                </div>

                                <button type="button" className="w-full bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold rounded-xl px-4 py-4 transition-all shadow-md flex items-center justify-center gap-2">
                                    <Send className="w-5 h-5" /> Send Message
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
