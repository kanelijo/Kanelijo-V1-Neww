// Icons replaced with Font Awesome
import Link from "next/link";
import ImageGallery from '../rooms/ImageGallery';
import ShareButton from '../rooms/ShareButton';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=2069&auto=format&fit=crop"

interface ShopCardProps {
    id: string;
    title: string;
    location: string;
    shop_type: string;
    price_range: string;
    imageUrl: string;
    images?: string[];
    is_premium?: boolean;
    average_rating?: number;
    total_reviews?: number;
}

export default function ShopCard({
    id, title, location, shop_type, price_range, imageUrl, images, is_premium, average_rating = 0, total_reviews = 0
}: ShopCardProps) {
    // Build the gallery images array (up to 5)
    const galleryImages = (images && images.length > 0)
        ? images.slice(0, 5)
        : [imageUrl || DEFAULT_IMAGE]

    return (
        <Link href={`/shops/${id}`} className="group block h-full">
            <div className="h-full flex flex-col bg-[var(--bg-surface)] rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[var(--border-strong)] transition-colors duration-200">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                        {is_premium && (
                            <span className="bg-[#FBF6EA] dark:bg-[#221F18] text-[#9A6B16] dark:text-[#DEC07D] border border-[#DFC68E]/70 dark:border-[#9A6B16]/40 px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 uppercase tracking-wider">
                                Sponsored
                            </span>
                        )}
                        <div className="bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-2.5 py-1 w-fit rounded-full text-[11px] font-semibold text-[var(--text-primary)] border border-[var(--border-glass)] flex items-center gap-1.5 uppercase">
                            <i className="fa-solid fa-store text-[#B24B2B] dark:text-[#E07A5B] text-xs" />
                            <span>{shop_type}</span>
                        </div>
                    </div>

                    {/* Share Button */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        <ShareButton 
                            title={title} 
                            text={`Check out this ${shop_type} in ${location} on Kanelijo: ${price_range}`} 
                            url={`/shops/${id}`}
                        />
                    </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                        <h3 className="font-semibold tracking-[-0.01em] text-base text-[var(--text-primary)] line-clamp-1 group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors">
                            {title}
                        </h3>
                        {total_reviews > 0 && (
                            <div className="flex items-center gap-1 shrink-0 bg-[#FBF6EA] dark:bg-[#221F18] px-2 py-0.5 rounded-full border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 tabular-nums">
                                <i className="fa-solid fa-star text-[#D9822B] text-[11px]" />
                                <span className="text-xs font-semibold text-[var(--text-primary)]">{typeof average_rating === 'number' ? average_rating.toFixed(1) : average_rating}</span>
                                <span className="text-[11px] text-[var(--text-secondary)]">({total_reviews})</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center text-[var(--text-secondary)] text-xs sm:text-sm mb-3">
                        <i className="fa-solid fa-location-dot text-[#B24B2B] dark:text-[#E07A5B] text-xs mr-1.5 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Price Range & View Details */}
                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                        <div className="flex flex-col min-w-0 pr-2">
                            <span className="text-[11px] text-[var(--text-secondary)] font-semibold mb-0.5 uppercase tracking-wider">Pricing</span>
                            <span className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5 truncate tabular-nums">
                                <i className="fa-solid fa-tag text-[#B24B2B] dark:text-[#E07A5B] text-xs shrink-0" />
                                <span className="truncate">{price_range || "Contact for details"}</span>
                            </span>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] text-xs font-medium px-3.5 py-1.5 transition-colors">
                            View
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
