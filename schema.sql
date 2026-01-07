-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. USERS & PROFILES
-- -----------------------------------------------------------------------------
-- Create a table for public profiles, linked to auth.users
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  avatar_url text,
  role text check (role in ('buyer', 'seller', 'admin')) default 'buyer',
  is_verified_seller boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Public read for basic info, update only by self
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on profiles for select
  using ( true );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- Trigger to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', coalesce(new.raw_user_meta_data->>'role', 'buyer'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- -----------------------------------------------------------------------------
-- 2. REQUESTS
-- -----------------------------------------------------------------------------
create table requests (
  id uuid default uuid_generate_v4() primary key,
  buyer_id uuid references profiles(id) not null,
  title text not null,
  description text,
  app_link text,
  service_type text check (service_type in ('rating', 'review', 'download')) not null,
  price_tier text check (price_tier in ('standard', 'premium')) not null,
  status text check (status in ('open', 'in_progress', 'completed', 'cancelled')) default 'open',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table requests enable row level security;

create policy "Anyone can view open requests"
  on requests for select
  using ( status = 'open' or auth.uid() = buyer_id );

-- -----------------------------------------------------------------------------
-- 3. OFFERS
-- -----------------------------------------------------------------------------
create table offers (
  id uuid default uuid_generate_v4() primary key,
  request_id uuid references requests(id) not null,
  seller_id uuid references profiles(id) not null,
  status text check (status in ('pending', 'accepted', 'rejected', 'completed', 'paid')) default 'pending',
  proof_url text, -- Link to storage
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table offers enable row level security;

create policy "Sellers can manage their offers"
  on offers for all
  using ( auth.uid() = seller_id );

create policy "Buyers can view offers on their requests"
  on offers for select
  using ( exists ( select 1 from requests where requests.id = offers.request_id and requests.buyer_id = auth.uid() ) );

-- -----------------------------------------------------------------------------
-- 4. MESSAGES (Chat)
-- -----------------------------------------------------------------------------
create table messages (
  id uuid default uuid_generate_v4() primary key,
  request_id uuid references requests(id) not null,
  sender_id uuid references profiles(id) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table messages enable row level security;

create policy "Participants can view and send messages"
  on messages for all
  using (
    sender_id = auth.uid() or 
    exists (
      select 1 from requests r
      left join offers o on o.request_id = r.id
      where r.id = messages.request_id
      and (r.buyer_id = auth.uid() or (o.seller_id = auth.uid() and o.status != 'rejected'))
    )
  );


-- -----------------------------------------------------------------------------
-- 5. REVIEWS
-- -----------------------------------------------------------------------------
create table reviews (
  id uuid default uuid_generate_v4() primary key,
  offer_id uuid references offers(id) not null,
  reviewer_id uuid references profiles(id) not null, -- Buyer
  target_id uuid references profiles(id) not null, -- Seller
  rating int check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table reviews enable row level security;

create policy "Public reviews"
  on reviews for select
  using ( true );

-- -----------------------------------------------------------------------------
-- STORAGE BUCKETS (Pseudo-code for setup)
-- -----------------------------------------------------------------------------
-- bucket: 'proofs'
-- policy: Seller can upload, Buyer can view if linked to their request.

-- bucket: 'verification_docs'
-- policy: Only Seller can upload own, Only Admin can view.
