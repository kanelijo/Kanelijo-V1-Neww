import Link from 'next/link'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { ArrowRight, Bed, Camera, Compass, Home, LandPlot, MapPin, Plus, Ruler, Store } from 'lucide-react'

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

function getTypeIcon(type: string) {
  switch (type) {
    case 'home': return <Home className="w-3.5 h-3.5 text-current opacity-80" aria-hidden="true" />
    case 'plot': return <LandPlot className="w-3.5 h-3.5 text-current opacity-80" aria-hidden="true" />
    case 'hall': return <Store className="w-3.5 h-3.5 text-current opacity-80" aria-hidden="true" />
    default: return <Home className="w-3.5 h-3.5 text-current opacity-80" aria-hidden="true" />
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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">

      {/* ── Editorial Header ───────────────────────────────────────────────── */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-8 pb-7 sm:pt-10 sm:pb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                Kanelijo Properties
              </p>
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-tight mb-2">
                Real Estate &amp; <span className="text-[#B24B2B] dark:text-[#E07A5B]">Properties</span>
              </h1>
              <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-xl">
                Verified homes, plots, and commercial shops directly from owners. Zero brokerage.
              </p>
            </div>

            {/* Desktop CTA */}
            <Link
              href="/list-property"
              className="hidden sm:inline-flex items-center gap-1.5 shrink-0 mt-2 px-5 py-2.5 rounded-full text-sm font-medium tracking-[-0.01em] bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white transition-colors"
            >
              <span>List property</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Sticky Filter Bar ──────────────────────────────────────────────── */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top,0px))] z-30 bg-[var(--bg-glass)] backdrop-blur-2xl border-b border-[var(--border-subtle)]">
        <div className="max-w-6xl mx-auto px-4 py-3 space-y-2.5">

          {/* Row 1 — Intent toggle */}
          <div className="flex gap-2">
            <Link
              prefetch={true}
              href={buildUrl({ intent: 'sale', type, city, sort })}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors border ${
                intent === 'sale'
                  ? 'bg-[#B24B2B] text-white border-[#B24B2B]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              Buy
            </Link>
            <Link
              prefetch={true}
              href={buildUrl({ intent: 'rent', type, city, sort })}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors border ${
                intent === 'rent'
                  ? 'bg-[#B24B2B] text-white border-[#B24B2B]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              Rent
            </Link>
            {intent && (
              <Link
                prefetch={true}
                href={buildUrl({ intent: undefined, type, city, sort })}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
              >
                All
              </Link>
            )}
          </div>

          {/* Row 2 — Type chips */}
          <div className="flex gap-2 flex-wrap">
            {[
              { label: 'All', value: undefined },
              { label: 'Homes', value: 'home' },
              { label: 'Plots', value: 'plot' },
              { label: 'Shops', value: 'hall' },
            ].map((chip) => (
              <Link
                key={chip.label}
                prefetch={true}
                href={buildUrl({ type: chip.value, intent, city, sort })}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-[-0.01em] transition-colors border ${
                  type === chip.value || (chip.value === undefined && !type)
                    ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A] dark:bg-[#F3F2EE] dark:text-[#141413] dark:border-[#F3F2EE]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {chip.value && getTypeIcon(chip.value)}
                <span>{chip.label}</span>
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
              <MapPin className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B24B2B] dark:text-[#E07A5B] pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                name="city"
                defaultValue={city || ''}
                placeholder="Search city..."
                className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl pl-9 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#B24B2B] transition-colors"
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
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] cursor-pointer transition-colors"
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
          <p className="text-sm text-[var(--text-secondary)] tabular-nums">
            <span className="font-semibold text-[var(--text-primary)]">{properties?.length ?? 0}</span>{' '}
            {(properties?.length ?? 0) === 1 ? 'property' : 'properties'}
          </p>

          {hasFilters && filterParts.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-[var(--text-secondary)] font-medium">Showing:</span>
              <span className="text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1 rounded-full">
                {filterParts.join(' · ')}
              </span>
              <Link
                href="/properties"
                className="text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] hover:underline"
              >
                × Clear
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
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-bento)] flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 flex items-center justify-center mb-4 text-[#B24B2B] dark:text-[#E07A5B]">
              <Home className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No properties found</h2>
            <p className="text-[var(--text-secondary)] text-sm mb-6 max-w-xs">
              {hasFilters
                ? `No matches for ${filterParts.join(', ')}. Try clearing a filter.`
                : 'No active listings yet. Add your home, plot, or shop.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/list-property"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white transition-colors"
              >
                <span>List property</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              {hasFilters && (
                <Link
                  href="/properties"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  Clear filters
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Mobile Floating CTA ────────────────────────────────────────────── */}
      <Link
        href="/list-property"
        className="sm:hidden fixed bottom-24 right-5 z-40 p-3.5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] flex items-center justify-center shadow-[var(--shadow-glass)] hover:scale-105 transition-transform duration-200"
        aria-label="List Your Property"
      >
        <Plus className="w-5 h-5" />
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
      className="group bg-[var(--bg-surface)] rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[var(--border-strong)] transition-colors duration-200 flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-canvas)]">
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
          <div className="w-full h-full flex items-center justify-center text-4xl text-[var(--text-secondary)] opacity-35">
            {typeEmoji}
          </div>
        )}

        {/* Type badge — top left */}
        <div className="absolute top-3 left-3 bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-3 py-1 rounded-full text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 shadow-sm border border-[var(--border-glass)]">
          {property.property_type === 'home' && <Home className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />}
          {property.property_type === 'plot' && <LandPlot className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />}
          {property.property_type === 'hall' && <Store className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />}
          <span>{typeLabel}</span>
        </div>

        {/* Sale / Rent badge — top right */}
        <div className="absolute top-3 right-3 bg-[#1A1A1A]/90 text-[#FAF9F6] dark:bg-[#F3F2EE]/90 dark:text-[#141413] backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider">
          For {property.listing_type === 'sale' ? 'Sale' : 'Rent'}
        </div>

        {/* Image count — bottom right */}
        {property.images?.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-[#141413]/65 backdrop-blur-md border border-white/15 text-white text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 tabular-nums">
            <Camera className="w-3 h-3" aria-hidden="true" />
            <span>{property.images.length}</span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">

        {/* City */}
        <p className="text-xs text-[var(--text-secondary)] mb-1 flex items-center gap-1 font-medium">
          <MapPin className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B] shrink-0" aria-hidden="true" />
          <span>{property.city}</span>
        </p>

        {/* Title */}
        <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-base mb-3 line-clamp-2 leading-snug group-hover:text-[#B24B2B] dark:group-hover:text-[#E07A5B] transition-colors">
          {property.title}
        </h3>

        {/* Key specs */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {/* Home specs */}
          {property.property_type === 'home' && (
            <>
              {property.metadata?.bhk_type && (
                <span className="inline-flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full tabular-nums">
                  <Bed className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                  {property.metadata.bhk_type}
                </span>
              )}
              {property.metadata?.total_area && (
                <span className="inline-flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full tabular-nums">
                  <Ruler className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                  {Number(property.metadata.total_area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.furnishing && (
                <span className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full">
                  {property.metadata.furnishing}
                </span>
              )}
            </>
          )}

          {/* Plot specs */}
          {property.property_type === 'plot' && (
            <>
              {property.metadata?.area && (
                <span className="inline-flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full tabular-nums">
                  <Ruler className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                  {Number(property.metadata.area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.facing && (
                <span className="inline-flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full">
                  <Compass className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                  {property.metadata.facing} Facing
                </span>
              )}
            </>
          )}

          {/* Hall / Shop specs */}
          {property.property_type === 'hall' && (
            <>
              {property.metadata?.carpet_area && (
                <span className="inline-flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full tabular-nums">
                  <Ruler className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                  {Number(property.metadata.carpet_area).toLocaleString('en-IN')}{' '}
                  {property.metadata.area_unit || 'Sq Ft'}
                </span>
              )}
              {property.metadata?.ideal_for && (
                <span className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1 rounded-full">
                  Ideal: {property.metadata.ideal_for}
                </span>
              )}
            </>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <span className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
              ₹{formatPrice(property.price)}
            </span>
            {property.listing_type === 'rent' && (
              <span className="text-xs text-[var(--text-secondary)] ml-1 font-medium">/mo</span>
            )}
          </div>
          <span className="text-xs font-medium bg-[var(--bg-canvas)] border border-[var(--border-subtle)] group-hover:bg-[#1A1A1A] group-hover:text-[#FAF9F6] dark:group-hover:bg-[#F3F2EE] dark:group-hover:text-[#141413] text-[var(--text-primary)] px-3.5 py-1.5 rounded-full transition-colors">
            View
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
