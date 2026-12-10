import { Briefcase, MapPin, Mail, Phone, DollarSign } from "lucide-react";
import ShareButton from '../rooms/ShareButton';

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
        <div className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-all duration-300 relative group flex flex-col h-full">

            {/* Header Area */}
            <div className="p-5 pb-4 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
                <div className="flex-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] bg-[#FAF0E9] dark:bg-[#231B16] border border-[#B24B2B]/15 mb-3 capitalize">
                        <Briefcase className="w-3.5 h-3.5" />
                        {job_type}
                    </span>
                    <h3 className="font-semibold tracking-[-0.01em] text-lg text-[var(--text-primary)] line-clamp-2 leading-snug mb-2 pr-10 group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors">
                        {title}
                    </h3>
                    <p className="text-[var(--text-secondary)] text-sm line-clamp-3 leading-relaxed">
                        {description}
                    </p>
                </div>
            </div>

            {/* Compensation & Contact */}
            <div className="p-5 bg-[var(--bg-canvas)]/60 flex-1 flex flex-col justify-end">
                <div className="mb-4">
                    <span className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider block mb-1">Pay / Salary</span>
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)] tabular-nums">
                        <DollarSign className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B]" />
                        {salary_info || "Negotiable"}
                    </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
                    <span className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider block mb-1">Apply Now</span>
                    {contact_email && (
                        <a href={`mailto:${contact_email}`} className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] hover:text-[#B24B2B] dark:hover:text-[#E07A5B] transition-colors truncate">
                            <Mail className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" />
                            <span className="truncate">{contact_email}</span>
                        </a>
                    )}
                    {contact_phone && (
                        <a href={`tel:${contact_phone}`} className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] hover:text-[#B24B2B] dark:hover:text-[#E07A5B] transition-colors tabular-nums">
                            <Phone className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" />
                            <span>{contact_phone}</span>
                        </a>
                    )}
                </div>
            </div>

            {/* Floating Share Button */}
            <div className="absolute top-4 right-4">
                <ShareButton 
                    title={title} 
                    text={`Check out this ${job_type} opportunity for students on Kanelijo: ${title}`} 
                    url={`/jobs`}
                />
            </div>
            
        </div>
    );
}
