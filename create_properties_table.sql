-- Create the properties table
create table public.properties (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  property_type text not null check (property_type in ('home', 'plot', 'hall')),
  listing_type text not null check (listing_type in ('sale', 'rent')),
  
  -- Core Fields
  title text not null,
  description text not null,
  price numeric not null,
  
  -- Location
  address text not null,
  city text not null,
  latitude double precision,
  longitude double precision,
  
  -- Media
  images text[] default '{}',
  
  -- Dynamic Metadata (JSONB for property-specific fields)
  -- For Home: bhk_type, total_area, furnishing, floor_number, total_floors, parking, age, ready_to_move, amenities
  -- For Plot: area, area_unit (sq ft/gaj), length, width, facing, boundary_wall, corner_plot, authority_approved
  -- For Hall: carpet_area, washrooms, furnishing, power_backup, ideal_for, lock_in_period
  metadata jsonb default '{}'::jsonb not null,
  
  -- Contact details
  contact_name text not null,
  contact_phone text not null,
  contact_whatsapp text,
  
  -- Metrics/Status
  status text default 'active' check (status in ('active', 'inactive', 'sold', 'rented')),
  views integer default 0,
  
  -- Timestamps
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Setup RLS (Row Level Security)
alter table public.properties enable row level security;

-- Policies
create policy "Properties are viewable by everyone."
  on public.properties for select
  using ( true );

create policy "Users can insert their own properties."
  on public.properties for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own properties."
  on public.properties for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own properties."
  on public.properties for delete
  using ( auth.uid() = user_id );

-- Optional: Create an index for faster searching by city and type
create index idx_properties_city on public.properties (city);
create index idx_properties_type on public.properties (property_type, listing_type);
