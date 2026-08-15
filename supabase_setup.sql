-- ==========================================
-- EstateElite Portfolio Schema setup for Supabase
-- ==========================================

-- 1. Agents Table
CREATE TABLE IF NOT EXISTS public.agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    initial TEXT,
    license TEXT,
    "propertiesCount" INTEGER DEFAULT 0,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    "isTopTier" BOOLEAN DEFAULT false,
    "isPremium" BOOLEAN DEFAULT false,
    image TEXT
);

-- Disable Row Level Security (RLS) for simple development testing
ALTER TABLE public.agents DISABLE ROW LEVEL SECURITY;

-- If RLS is forced or re-enabled, ensure public/anonymous write-read policies are active
DROP POLICY IF EXISTS "Allow public select" ON public.agents;
CREATE POLICY "Allow public select" ON public.agents FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow public insert" ON public.agents;
CREATE POLICY "Allow public insert" ON public.agents FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow public update" ON public.agents;
CREATE POLICY "Allow public update" ON public.agents FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Allow public delete" ON public.agents;
CREATE POLICY "Allow public delete" ON public.agents FOR DELETE USING (true);

-- 2. Properties Table
CREATE TABLE IF NOT EXISTS public.properties (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    "priceRaw" BIGINT NOT NULL,
    "priceFormatted" TEXT,
    type TEXT,
    address TEXT,
    city TEXT,
    bedrooms INTEGER,
    bathrooms INTEGER,
    sqft INTEGER,
    image TEXT,
    "isPremium" BOOLEAN DEFAULT false,
    "agentId" TEXT REFERENCES public.agents(id) ON DELETE SET NULL,
    "interestedUsersCount" INTEGER DEFAULT 0,
    "hasUserShowedInterest" BOOLEAN DEFAULT false
);

ALTER TABLE public.properties DISABLE ROW LEVEL SECURITY;

-- If RLS is forced or re-enabled, ensure public/anonymous write-read policies are active
DROP POLICY IF EXISTS "Allow public select" ON public.properties;
CREATE POLICY "Allow public select" ON public.properties FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow public insert" ON public.properties;
CREATE POLICY "Allow public insert" ON public.properties FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow public update" ON public.properties;
CREATE POLICY "Allow public update" ON public.properties FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Allow public delete" ON public.properties;
CREATE POLICY "Allow public delete" ON public.properties FOR DELETE USING (true);

-- 3. Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    buyer TEXT,
    seller TEXT,
    property TEXT,
    date TEXT,
    status TEXT
);

ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;

-- If RLS is forced or re-enabled, ensure public/anonymous write-read policies are active
DROP POLICY IF EXISTS "Allow public select" ON public.transactions;
CREATE POLICY "Allow public select" ON public.transactions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow public insert" ON public.transactions;
CREATE POLICY "Allow public insert" ON public.transactions FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow public update" ON public.transactions;
CREATE POLICY "Allow public update" ON public.transactions FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Allow public delete" ON public.transactions;
CREATE POLICY "Allow public delete" ON public.transactions FOR DELETE USING (true);

-- 4. Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    "invoiceNumber" TEXT PRIMARY KEY,
    entity TEXT,
    amount TEXT,
    method TEXT,
    "processingDate" TEXT,
    "iconType" TEXT
);

ALTER TABLE public.payments DISABLE ROW LEVEL SECURITY;

-- If RLS is forced or re-enabled, ensure public/anonymous write-read policies are active
DROP POLICY IF EXISTS "Allow public select" ON public.payments;
CREATE POLICY "Allow public select" ON public.payments FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow public insert" ON public.payments;
CREATE POLICY "Allow public insert" ON public.payments FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow public update" ON public.payments;
CREATE POLICY "Allow public update" ON public.payments FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Allow public delete" ON public.payments;
CREATE POLICY "Allow public delete" ON public.payments FOR DELETE USING (true);

-- ==========================================
-- SEED INITIAL DATASET FOR IMMEDIATE PREVIEW
-- ==========================================

-- Seed Initial Agents
INSERT INTO public.agents (id, name, initial, license, "propertiesCount", email, phone, "isTopTier", "isPremium", image)
VALUES 
('agent-1', 'Ahmed Raza', 'AR', 'LIC1001', 2, 'ahmed.raza@estateelite.pk', '+92 300 1234567', true, false, 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXVRgXt5JyIMi3gf5ZPdis7VCauH5mVzQkbP5-6AH4x0BS14O1pLjLqhfU2eP62UXE6mT9RAoBI--EY_INjzn8UbW2ZNLHCqqspEzOL-eVZDtXnsxOy98Re0aqVoTwfxHCICK-G69tQh3uLauuYv__QjALbE8_3do42hL1U5ipd8lM2zKoqglAqyUs8TQcjOnEsad8SYWeSnfDgwahGzY0WOP3Jusnn0lv9XGZx-XKQ-qjNjlqEcmRJlpF13YYvdFJdcSmb8KMhSM'),
('agent-2', 'Hina Malik', 'HM', 'LIC1002', 2, 'hina.malik@estateelite.pk', '+92 321 9876543', false, true, 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHxayTN25U8IHXokP6mcLLuzsaOsT5KK8abMP8TzZi9OlN67hEwD6pDDY4D3_oisl9sFKMZ0ujMuDOMVkXAiv8tI081ENuY4kpNGgE9UwQ5wfB-xezA_apIjvb5h7OTAhnoasas22ZuEq0x3umAc4vi6Ot5l98_GO0ALZeLF3IlI18-q9zpljx76ydzw3tfOWgaEjeynhBFj2B2XdBS2eip3Ux_edgO_QzqqHK66fS83dGJIRWEWsi5ABAPH45bfKm9pDf7izfbZw'),
('agent-3', 'Sara Khan', 'SK', 'LIC1003', 1, 'sara.khan@estateelite.pk', '+92 312 4567890', false, false, 'https://lh3.googleusercontent.com/aida-public/AB6AXuBV7h3AgQjrx6ZbnprEah5-YC2V8KLaLJB8tAKe1A83Di_um3hRWPd38IWQqNfnrQiEUoXRxwU-Cs5x9hkgPNDtiPC5jHf8ruSVYbrcM2zJhYKCgRc8_MxdBg1ZzGWLIdGC9Hb_Qi06y7NP4P7bU2TGK8Omo4vLCGawmb-sapaJhmbnCzLq1adoqXHoPo35VAhw_QCCP6oF2zCu1PqwzNcvt9h4qFiekxzkkeIXy9vJsL8OIbPlwWFVuzs4j2Yhh-3YYgLeh7pktC4'),
('agent-4', 'Omar Sharif', 'OS', 'LIC1004', 1, 'omar.sharif@estateelite.pk', '+92 333 7654321', true, false, 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWHuQMSmEqbj2JkD4FVkH44rpw7mrFv6FeWmuM6FD_lBkx1LBeiuqzlwtUHTK4PcJRNeNvNEwQFGXl1Ra4dJMlmHhJzpbd6-SO2AbM8N9lkzpExl3EuB39McaC59ST5VIQ11LfPnSNRd2f_4giFWsPT_lZEK02Ko48Opds9Eg-sKwieB5tk2dCuHrpqux0DNE5bdCH7FkXgdRTwxg3ebezj-sQXoJSPSYjJm42EJpr1H-_glHnU6kxZpEsqjYLjQ5Cl5J9WJzBFJ8'),
('agent-5', 'Zain Malik', 'ZM', 'LIC1005', 1, 'zain.malik@estateelite.pk', '+92 345 8765432', false, false, 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCyeR3PSK2_8FtZxwngVTriXwt19-HVSGPm5IyANLxxFN8dtwo5d84qAzfwjIjS89zOin8h6O7LtU4ATCYRY4VO0r8Cw2BGQbcrrWWgAKbyHuM5Y97jnVOtO45WBdX7XuqpJ3zqaOZK0LLu5TdgiSyrV9DiNyGacvghwSdyH6Hgs6IA7i0mxZ0_Dc5RxY89l7fKaDloPugegYGuZ5uoT41DAv6hIbKw95yIUipZ8nxka51eFvoHk2E7vInZbwNUTC46qVbT3q20L4')
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Properties
INSERT INTO public.properties (id, title, "priceRaw", "priceFormatted", type, address, city, bedrooms, bathrooms, sqft, image, "isPremium", "agentId", "interestedUsersCount", "hasUserShowedInterest")
VALUES
('prop-1', 'The Grand Estate', 125000000, '125M PKR', 'House', 'Gulberg III, Lahore', 'Lahore', 5, 6, 4500, 'https://lh3.googleusercontent.com/aida-public/AB6AXuAB0on7U_E5sNphJEv9giSDK996nzCtYTYbP0qYGbX0MwtwxNlCVWnKYVcHH6jorl3g_71IJnHKDnv5rtzFi9jXXTJaFHA3s3PWmtCmuWUYnJSi7NZafSfFjCdrHb_sFyUmhC7KXwmYRkcyD7bi0tmracxCHnm2BHWQOjeLdUfJKwpu1rKN6zL08P0FF25yHRMs15UZKUIa6fL4z5qyvbwztQyCVbEjuIIn1MIefZ-pV3Mq2xY6de7sdebuhla3QKr5AMB1B9crs4U', true, 'agent-1', 14, false),
('prop-2', 'Skyline Penthouse', 85000000, '85M PKR', 'Apartment', 'E-7, Islamabad', 'Islamabad', 3, 4, 3200, 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2n64_y1R6Uy_mvzV_ntyKWD2LlOemcO18j6He0jFW-E1t-NiqLjwWCfjrTCetCio27cFunpqURnnQcia2aAXxU_u4UTMmaCvTm-8mUUppSrUJfX3AA9FI-b4VP-vG6HkZOZcr9-1UtM6Jn5vcv65lzZRc2PJds1WirMBNjCKvZTK88vBeYSKLXEhLhgxCSSAT3mMg1dG4xtJ9LkoCHIEUagecSnH0fo07QuR_ZTr0P2icdd46xuzNJSx4NxhH_ueKmGcmFLkIRYk', false, 'agent-3', 9, false),
('prop-3', 'Royal DHA Mansion', 210000000, '210M PKR', 'House', 'Phase 6, DHA Lahore', 'Lahore', 7, 8, 8000, 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYic2mlFYO_lzErCp7WWAq6xt1oqV_ccEzos34_WqzUad0yo60fqsstQuqM74aNKsFCL6xBCI_g86B7GcQz2sUROh19kymeff6FovD8_9yltuOihkTdL37rEM1bm2-j8_PHbJSeGxWneEJ4IbTtxn2quizVdy_3-0gdQb3Ja7tX_D4f0lNSaDvHB3Fb1CguabCTBMlL64DYcCMtZ8RO-zoZXJ0pXGIrLoUjGZOXaDmrMpbLWeLyNq1rzzJWEdWSLTrzHUbi00Yplg', true, 'agent-4', 22, false),
('prop-4', 'Modernist Gulberg Villa', 85000000, 'Rs. 85,000,000', 'House', 'Gulberg III, Lahore', 'Lahore', 4, 5, 4100, 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVkC2-tEybWXqSiTziesttp1CgZTU2W-Ncpkr-5igAy4bvDuonWZtojNEg48QIErP0JYqHapFQ2WZhOp16UOZ3tvUeQ1HP8Ak2dKtlG9djtWOklolBOLQPDfMGQQ4OoHHVH8ubpO5f396B9yKyfULnyKjr4eOUTMMX8g_TNZh7SVixuOnIL8MSJKZGGSnIdGxNLntmIoPTXE7bbf2uDVSy8ylYJNnHahJwgZs0qzJE4VGpIE7J7Iy_WU58fCggagYX1YZK54jKNB0', true, 'agent-1', 12, false),
('prop-5', 'Margalla View Estate', 42000000, 'Rs. 42,000,000', 'House', 'Sector F-7, Islamabad', 'Islamabad', 3, 4, 2800, 'https://lh3.googleusercontent.com/aida-public/AB6AXuB34xVuTtxLef7iHPdysOx_od71VeWz8tFBqmgWH65MdWsr_S3UAnxF3j3nFaXxMh3mOnPDLEFvJRoHd9l9-lnGIRbWvwYd_LSPGIaPVzRLt3v4cF2D7ySBTZ6DYdP8kF_m-LZaNf3darIPRZObcjwb__zVbLOs3Iasn2HezDJdfQQdqjUGaxQjhifx5eFZli2OB0Ot0dvud6hcH_nWiG3es5GlCu10S6JqOgr8lP2RlAmCraztsaG2Awxx5HH23Rw2tOx9LYowTV8', false, 'agent-3', 6, false),
('prop-6', 'DHA Phase 6 Smart Home', 25000000, 'Rs. 25,000,000', 'House', 'DHA Phase 6, Lahore', 'Lahore', 5, 6, 4800, 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGRWuGpoKVK4Pb4-wCLtQD4_PXACpkFeBgKyoc1h-SJnZNf7NW-0f4x7tMLnFuQZ6ypZ_Mpq7JhwelZeyPw5b8ODKgTrenG4rkwCaHibEXIwfqtcNaBfUqzBy2OwGeCl9juTcFkAmXFzgbALe10vHYKKJS7KsTSo9lQpoIv_didPcDR9ysn8rhIU-kHeopuRr778BsvzqflucKaqDA8C_r96w6k-kE1SotOH-bCxBV0Kua-8UzhGiEtcqOPVTQnc4_h4Oa4r2K5cM', true, 'agent-4', 15, false),
('prop-7', 'Commercial Hub Suite', 120000000, 'Rs. 120,000,000', 'Commercial', 'Blue Area, Islamabad', 'Islamabad', 0, 0, 4500, 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYS8JmBc3I7s_6SXkIrwt2GszEcFWFjALrmaBjQkQuaMv_rWty396-xH138aDTtin3hcE0YYiL2S-YS7ZVWyFXy-ce_V6dRXHSQeCyeQDbKqvLGQQeU9OCYDL8FuRBRhjsJm6mzw9jtXoCxICj3Dg5Uhzdn6Pzw8W1C3rZoQP_E6P5jq4OGkpNUtKmGabJbVcTLVSA4FN0EN9fiz6ip4bfSO0WZGQdxDPbp_7WrhTAQbf-a11zHNmLYppft6yZiawwSObOY5TyhCA', false, 'agent-5', 18, false),
('prop-8', 'The Sapphire Heights Villa', 450000000, 'PKR 450M', 'House', 'Gulberg III, Lahore', 'Lahore', 6, 7, 6800, 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMRaFNKRIhYWgjruQ88yjjpz-LsGxO3PcLT4BxGakX3NcCsucH1O5k-tANOt3TRoZuH1R9uMpkGUT47T8xXrtLRGsRE-DJmOO8NtrbEgM_EcxKWY1ODo0THknqSQjoO-xquANS2yWXn9P57ojILXIMZ6JyHGYNGBbJT_Xzx257NxHugM7HHao2aE2cIpX4DFdGl7ycfH_ef2TKusU7M1afQQJMj3Ig5vaXEk9bxUjXPyQz-zE2uZFcsLiM39n4JSV0tg96PEYrvns', true, 'agent-2', 14, false)
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Transactions
INSERT INTO public.transactions (id, buyer, seller, property, date, status)
VALUES
('#TR-8821', 'Ahmed Khan', 'EstateDev Group', 'Gulberg Penthouse', 'Oct 24, 2023', 'Available'),
('#TR-8819', 'Zainab Ali', 'Prime Realty', 'DHA Phase 6 Villa', 'Oct 22, 2023', 'Sold'),
('#TR-8815', 'Bilal Sheikh', 'Direct Owner', 'E-11 Heights', 'Oct 20, 2023', 'Pending'),
('#TR-8812', 'Omar Farooq', 'Skyline Lux', 'Bahria Town Plot', 'Oct 18, 2023', 'Available')
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Payments
INSERT INTO public.payments ("invoiceNumber", entity, amount, method, "processingDate", "iconType")
VALUES
('INV-00941', 'Skyline Heights Maintenance', '₨ 45,000', 'Bank Transfer', 'Oct 25, 2023', 'apartment'),
('INV-00938', 'Agent Commission - Usman R.', '₨ 1,250,000', 'Cheque', 'Oct 23, 2023', 'person')
ON CONFLICT ("invoiceNumber") DO NOTHING;
