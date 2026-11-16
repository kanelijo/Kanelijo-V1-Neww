import Link from 'next/link'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

function getPublicSupabase() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )
}

// Cache properties per unique filter combo -- only first request hits Supabase
const getCachedProperties = unstable_cache(
  async (type: string, intent: string, city: string, sort: string) => {
    const supabase = getPublicSupabase()
    let query = supabase.from('properties').select('*').eq('status', 'active')
    if (type) query = query.eq('property_type', type)
    if (intent) query = query.eq('listing_type', intent)
    if (city) query = query.ilike('city', `%${city}%`)
    if (sort === 'price_asc') query = query.order('price', { ascending: true })
    else if (sort === 'price_desc') query = query.order('price', { ascending: false })
    else query = query.order('created_at', { ascending: false })
    const { data } = await query
    return data || []
  },
  ['properties-list'],
  { revalidate: 60, tags: ['properties'] }
)

// ─── Price Formatter ─────────────────────────────────────────────────────────
function formatPrice(price: number): string {
  if (price >= 10000000) return `${(price / 10000000).toFixed(1)}Cr`
  if (price >= 100000) return `${(price / 100000).toFixed(1)}L`
  if (price >= 1000) return `${(price / 1000).toFixed(0)}K`
  return price.toLocaleString('en-IN')
}

// ─── Type helpers ─────────────────────────────────────────────────────────────
function getTypeEmoji(type: string): string {
  switch (type) {
    case 'home': return '🏠'
    case 'plot': return '🏗️'
    case 'hall': return '🏢'
    default: return '🏠'
  }
}

function getTypeLabel(type: string): string {
  switch (type) {
    case 'home': return 'Home'
    case 'plot': return 'Plot'
    case 'hall': return 'Shop'
    default: return type
  }
}

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined }
}): Promise<Metadata> {
  const type = searchParams.type
  const intent = searchParams.intent
  const city = searchParams.city

  const parts: string[] = []
  if (intent === 'sale') parts.push('Properties for Sale')
  else if (intent === 'rent') parts.push('Properties for Rent')
  else parts.push('Properties for Sale & Rent')

  if (type) parts.push(`· ${getTypeLabel(type)}s`)
  if (city) parts.push(`· ${city}`)

  const title = parts.join(' ') + ' — Kanelijo'

  return {
    title,
    description:
      'Browse homes, plots, and shops for sale or rent. Zero brokerage. Direct owner contact. Kanelijo Properties.',
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined }
}) {
  const type = (searchParams.type || '') as string
  const intent = (searchParams.intent || '') as string
  const city = (searchParams.city || '') as string
  const sort = (searchParams.sort || '') as string

  // Served from cache -- only the first request per unique filter combo hits Supabase
  const properties = await getCachedProperties(type, intent, city, sort)

  const hasFilters = !!(type || intent || city)

  // ── Active filter label ─────────────────────────────────────────────────────
  const filterParts: string[] = []
  if (type) filterParts.push(getTypeLabel(type) + 's')
  if (intent) filterParts.push(intent === 'sale' ? 'Buy' : 'Rent')
  if (city) filterParts.push(city)

  return (
    <div className="min-h-screen bg-[#FAF9F6]">

      {/* ── Editorial Header ───────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-5 sm:pt-6 sm:pb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#E83A30] mb-2">
              Kanelijo Properties
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal text-[#111111] leading-tight mb-1">
              Real Estate &amp; Properties
            </h1>
            {/* Decorative rule */}
            <div
              className="h-px w-full max-w-xs my-3"
              style={{
                background: 'linear-gradient(to right, #E83A30, #F0994E, transparent)',
              }}
            />
            <p className="text-stone-500 text-sm sm:text-base">
              Homes · Plots · Shops for Sale &amp; Rent
            </p>
            <p className="text-stone-400 text-xs sm:text-sm mt-1">
              Zero brokerage. Direct owner contact.
            </p>
          </div>

          {/* Desktop CTA */}
          <Link
            href="/list-property"
            className="hidden sm:inline-flex items-center gap-1.5 shrink-0 mt-2 px-5 py-2.5 rounded-full text-sm font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #E83A30, #F0994E)' }}
          >
            List Your Property Free →
          </Link>
        </div>
      </div>

      {/* ── Sticky Filter Bar ──────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/60 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 space-y-3">

          {/* Row 1 — Intent toggle */}
          <div className="flex gap-2">
            <Link
              prefetch={true}
              href={buildUrl({ intent: 'sale', type, city, sort })}
              className={`px-6 py-2 rounded-full text-sm font-black uppercase tracking-wider transition-all duration-200 ${
                intent === 'sale'
                  ? 'text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
              style={
                intent === 'sale'
                  ? { background: 'linear-gradient(135deg, #E83A30, #F0994E)' }
                  : {}
              }
            >
              Buy
            </Link>
            <Link
              prefetch={true}
              href={buildUrl({ intent: 'rent', type, city, sort })}
              className={`px-6 py-2 rounded-full text-sm font-black uppercase tracking-wider transition-all duration-200 ${
                intent === 'rent'
                  ? 'text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
              style={
                intent === 'rent'
                  ? { background: 'linear-gradient(135deg, #E83A30, #F0994E)' }
                  : {}
              }
            >
              Rent
            </Link>
            {intent && (
              <Link
                prefetch={true}
                href={buildUrl({ intent: undefined, type, city, sort })}
                className="px-4 py-2 rounded-full text-sm font-semibold text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-all duration-200"
              >
                All
              </Link>
            )}
          </div>

          {/* Row 2 — Type chips */}
          <div className="flex gap-2 flex-wrap">
            {[
              { label: 'All', value: undefined },
              { label: '🏠 Homes', value: 'home' },
              { label: '🏗️ Plots', value: 'plot' },
              { label: '🏢 Shops', value: 'hall' },
            ].map((chip) => (
              <Link
                key={chip.label}
                prefetch={true}
                href={buildUrl({ type: chip.value, intent, city, sort })}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  type === chip.value || (chip.value === undefined && !type)
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                {chip.label}
              </Link>
            ))}
          </div>

          {/* Row 3 — City search + Sort */}
          <div className="flex gap-2 items-center">
            {/* City search */}
            <form method="GET" action="/properties" className="flex-1 relative">
              <input type="hidden" name="intent" value={intent || ''} />
              <input type="hidden" name="type" value={type || ''} />
              <input type="hidden" name="sort" value={sort || ''} />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm pointer-events-none">
                📍
              </span>
              <input
                type="text"
                name="city"
                defaultValue={city || ''}
                placeholder="Search city..."
                className="w-full bg-white border border-stone-200 rounded-full pl-8 pr-4 py-2 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30]/50 transition-all"
              />
            </form>

            {/* Sort dropdown */}
            <form method="GET" action="/properties" className="shrink-0">
              <input type="hidden" name="intent" value={intent || ''} />
              <input type="hidden" name="type" value={type || ''} />
              <input type="hidden" name="city" value={city || ''} />
              <select
                name="sort"
                defaultValue={sort || ''}
                onChange={undefined}
                className="bg-white border border-stone-200 rounded-full px-3 py-2 text-xs font-semibold text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 cursor-pointer"
                // Auto-submit on change via onchange is not possible server-side; user submits via Enter or we wrap in a submit button
              >
                <option value="">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
              <button type="submit" className="sr-only">Sort</button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Results count + active filter chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <p className="text-sm text-stone-500">
            <span className="font-bold text-stone-800">{properties?.length ?? 0}</span>{' '}
            {(properties?.length ?? 0) === 1 ? 'property' : 'properties'} found
          </p>

          {hasFilters && filterParts.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-stone-500 font-medium">Showing:</span>
              <span className="text-xs font-semibold text-stone-700 bg-stone-100 px-3 py-1 rounded-full">
                {filterParts.join(' · ')}
              </span>
              <Link
                href="/properties"
                className="text-xs font-bold text-[#E83A30] hover:underline"
              >
                × Clear all
              </Link>
            </div>
          )}
        </div>

        {/* ── Property Grid ────────────────────────────────────────────────── */}
        {properties && properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          /* ── Empty State ──────────────────────────────────────────────── */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-7xl opacity-20 mb-6">🏠</span>
            <h2 className="text-xl font-bold text-stone-800 mb-2">No properties found</h2>
            <p className="text-stone-500 text-sm mb-6 max-w-xs">
              {hasFilters
                ? `We couldn't find any properties matching ${filterParts.join(', ')}. Try adjusting your filters.`
                : 'No active property listings at the moment. Be the first to list yours!'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/list-property"
                className="px-6 py-3 rounded-full text-sm font-bold text-white shadow-sm hover:shadow-md hover:scale-105 transition-all duration-200"
                style={{ background: 'linear-gradient(135deg, #E83A30, #F0994E)' }}
              >
                List Your Property Free →
              </Link>
              {hasFilters && (
                <Link
                  href="/properties"
                  className="px-6 py-3 rounded-full text-sm font-bold text-stone-700 bg-white border border-stone-200 hover:border-stone-300 hover:bg-stone-50 transition-all duration-200"
                >
                  Clear filters →
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Mobile Floating CTA ────────────────────────────────────────────── */}
      <Link
        href="/list-property"
        className="sm:hidden fixed bottom-6 right-5 z-40 w-14 h-14 rounded-full text-white text-2xl font-bold flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-200"
        style={{ background: 'linear-gradient(135deg, #E83A30, #F0994E)' }}
        aria-label="List Your Property"
      >
        +
      </Link>
    </div>
  )
}

// ─── Property Card ─────────────────────────────────────────────────────────────
function PropertyCard({ property }: { property: any }) {
  const typeEmoji = getTypeEmoji(property.property_type)
  const typeLabel = getTypeLabel(property.property_type)

  return (
    <Link
      prefetch={true}
      href={`/properties/${property.id}`}
      className="group bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-md hover:border-stone-300 transition-all duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        {property.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={property.images[0]}
            alt={property.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">
            {typeEmoji}
          </div>
        )}

        {/* Type badge — top left */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-stone-800 flex items-center gap-1.5 shadow-sm border border-stone-200/60">
          {typeEmoji} {typeLabel}
        </div>

        {/* Sale / Rent badge — top right */}
        <div className="absolute top-3 right-3 bg-[#111111] text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
          For {property.listing_type === 'sale' ? 'Sale' : 'Rent'}
        </div>

        {/* Image count — bottom right */}
        {property.images?.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
            📷 {property.images.length}
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-5 flex-1 flex flex-col">

        {/* City */}
        <p className="text-xs text-stone-500 mb-1 flex items-center gap-1">
          📍 {property.city}
        </p>

        {/* Title */}
        <h3 className="font-bold text-stone-900 text-base mb-3 line-clamp-2 leading-tight group-hover:text-[#E83A30] transition-colors">
          {property.title}
        </h3>

        {/* Key specs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {/* Home specs */}
          {property.property_type === 'home' && (
            <>
              {property.metadata?.bhk_type && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  🛏 {property.metadata.bhk_type}
                </span>
              )}
              {property.metadata?.total_area && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  📐 {Number(property.metadata.total_area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.furnishing && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {property.metadata.furnishing}
                </span>
              )}
            </>
          )}

          {/* Plot specs */}
          {property.property_type === 'plot' && (
            <>
              {property.metadata?.area && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  📐 {Number(property.metadata.area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.facing && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {property.metadata.facing} Facing
                </span>
              )}
            </>
          )}

          {/* Hall / Shop specs */}
          {property.property_type === 'hall' && (
            <>
              {property.metadata?.carpet_area && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  📐 {Number(property.metadata.carpet_area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.ideal_for && (
                <span className="bg-stone-100 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  Ideal: {property.metadata.ideal_for}
                </span>
              )}
            </>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span className="text-xl font-serif font-normal text-[#111111]">
              ₹{formatPrice(property.price)}
            </span>
            {property.listing_type === 'rent' && (
              <span className="text-xs text-stone-500 ml-1">/mo</span>
            )}
          </div>
          <span className="text-xs font-bold bg-stone-100 group-hover:bg-[#E83A30] group-hover:text-white text-stone-700 px-3 py-1.5 rounded-full transition-all">
            View →
          </span>
        </div>
      </div>
    </Link>
  )
}

// ─── URL Builder helper ────────────────────────────────────────────────────────
function buildUrl(params: {
  intent?: string
  type?: string
  city?: string
  sort?: string
}): string {
  const p = new URLSearchParams()
  if (params.intent) p.set('intent', params.intent)
  if (params.type) p.set('type', params.type)
  if (params.city) p.set('city', params.city)
  if (params.sort) p.set('sort', params.sort)
  const qs = p.toString()
  return `/properties${qs ? `?${qs}` : ''}`
}
