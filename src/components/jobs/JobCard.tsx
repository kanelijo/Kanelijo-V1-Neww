import { Briefcase, MapPin, Mail, Phone, DollarSign, ArrowRight } from "lucide-react";
import ShareButton from '../rooms/ShareButton';
import Link from 'next/link';

interface JobCardProps {
    id: string;
    title: string;
    description: string;
    job_type: string;
    salary_info: string;
    contact_email: string;
    contact_phone: string;
}

export default function JobCard({
    id, title, description, job_type, salary_info, contact_email, contact_phone
}: JobCardProps) {
    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group flex flex-col h-full">

            {/* Full Card Link overlay */}
            <Link href={`/jobs/${id}`} className="absolute inset-0 z-0" aria-label={`View details for ${title}`} />

            {/* Header Area */}
            <div className="p-5 pb-4 border-b border-gray-50 flex items-start justify-between gap-4 z-10 relative pointer-events-none">
                <div className="flex-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-blue-700 bg-blue-50 mb-3 capitalize">
                        <Briefcase className="w-3.5 h-3.5" />
                        {job_type}
                    </span>
                    <Link href={`/jobs/${id}`} className="pointer-events-auto">
                        <h3 className="font-bold text-xl text-gray-900 line-clamp-2 leading-tight mb-2 hover:text-blue-600 transition-colors">
                            {title}
                        </h3>
                    </Link>
                    <p className="text-gray-500 text-sm line-clamp-3">
                        {description}
                    </p>
                </div>
            </div>

            {/* Compensation & Contact */}
            <div className="p-5 bg-gray-50/50 flex-1 flex flex-col justify-end z-10 relative">
                <div className="mb-4">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Pay / Salary</span>
                    <div className="flex items-center gap-1.5 font-black text-gray-900">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        {salary_info || "Negotiable"}
                    </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-gray-200">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Apply Now</span>
                    {contact_email && (
                        <a href={`mailto:${contact_email}`} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                            <Mail className="w-4 h-4 text-gray-400" />
                            {contact_email}
                        </a>
                    )}
                    {contact_phone && (
                        <a href={`tel:${contact_phone}`} className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                            <Phone className="w-4 h-4 text-gray-400" />
                            {contact_phone}
                        </a>
                    )}
                    <Link href={`/jobs/${id}`} className="mt-2 flex items-center justify-between text-sm font-bold text-[#E83A30] hover:text-[#d03326] transition-colors pointer-events-auto bg-red-50 px-4 py-2 rounded-xl text-center w-full">
                        <span>View Full Details</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            {/* Floating Share Button */}
            <div className="absolute top-4 right-4 z-20 pointer-events-auto">
                <ShareButton 
                    title={title} 
                    text={`Check out this ${job_type} opportunity for students on Kanelijo: ${title}`} 
                    url={`/jobs/${id}`}
                />
            </div>
            
        </div>
    );
}
