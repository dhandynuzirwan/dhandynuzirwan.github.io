-- ========================================================
-- DHANDY PORTOFOLIO DATABASE SCHEMA & SEED DATA
-- Jalankan skrip ini di SQL Editor di Supabase Dashboard
-- ========================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE TABLES

-- Projects Table (Karya Terbaru / Portofolio)
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en TEXT NOT NULL,
    title_id TEXT NOT NULL,
    client TEXT,
    slug TEXT,
    skills TEXT[] DEFAULT '{}',
    description_en TEXT,
    description_id TEXT,
    goals_en TEXT,
    goals_id TEXT,
    image TEXT NOT NULL,
    gallery TEXT[] DEFAULT '{}',
    sort_order INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiences Table (Pengalaman Kerja / Organisasi)
CREATE TABLE IF NOT EXISTS public.experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    type TEXT,
    description_id TEXT,
    description_en TEXT,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skills Table (Tech Stack & Tools)
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    icon TEXT,
    category TEXT DEFAULT 'tech',
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Education Table (Pendidikan & Sertifikasi)
CREATE TABLE IF NOT EXISTS public.education (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en TEXT NOT NULL,
    title_id TEXT NOT NULL,
    description_en TEXT,
    description_id TEXT,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact Messages Table (Pesan Masuk dari Form Kontak)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profile Settings Table (Konten Hero Section & About Me)
CREATE TABLE IF NOT EXISTS public.profile_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hero_welcome_id TEXT,
    hero_welcome_en TEXT,
    hero_im_id TEXT,
    hero_im_en TEXT,
    hero_role TEXT,
    hero_desc_id TEXT,
    hero_desc_en TEXT,
    hero_image TEXT,
    about_grad_text_id TEXT,
    about_grad_text_en TEXT,
    about_grad_sub_id TEXT,
    about_grad_sub_en TEXT,
    about_paragraphs_id TEXT[] DEFAULT '{}',
    about_paragraphs_en TEXT[] DEFAULT '{}',
    about_image TEXT,
    resume_url TEXT,
    email TEXT,
    phone TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- GRANT TABLE PRIVILEGES TO anon & authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public can view projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;

DROP POLICY IF EXISTS "Public can view experiences" ON public.experiences;
DROP POLICY IF EXISTS "Admins can manage experiences" ON public.experiences;

DROP POLICY IF EXISTS "Public can view skills" ON public.skills;
DROP POLICY IF EXISTS "Admins can manage skills" ON public.skills;

DROP POLICY IF EXISTS "Public can view education" ON public.education;
DROP POLICY IF EXISTS "Admins can manage education" ON public.education;

DROP POLICY IF EXISTS "Public can insert contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can manage contact messages" ON public.contact_messages;

DROP POLICY IF EXISTS "Public can view profile settings" ON public.profile_settings;
DROP POLICY IF EXISTS "Admins can manage profile settings" ON public.profile_settings;

-- Create Policies
-- Read: Anyone can read projects, experiences, skills, education
CREATE POLICY "Public can view projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public can view experiences" ON public.experiences FOR SELECT USING (true);
CREATE POLICY "Public can view skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Public can view education" ON public.education FOR SELECT USING (true);
CREATE POLICY "Public can view profile settings" ON public.profile_settings FOR SELECT USING (true);

-- Insert Contact Message: Anyone can submit message
CREATE POLICY "Public can insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Admin CRUD: Authenticated users can perform any action
CREATE POLICY "Admins can manage projects" ON public.projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage experiences" ON public.experiences FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage skills" ON public.skills FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage education" ON public.education FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage contact messages" ON public.contact_messages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage profile settings" ON public.profile_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 4. STORAGE BUCKET CONFIGURATION
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-assets', 'portfolio-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
DROP POLICY IF EXISTS "Public can view portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete portfolio assets" ON storage.objects;

CREATE POLICY "Public can view portfolio assets" ON storage.objects
FOR SELECT USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can upload portfolio assets" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can update portfolio assets" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Authenticated users can delete portfolio assets" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'portfolio-assets');

-- 5. SEED DATA

-- Projects Seed
INSERT INTO public.projects (title_en, title_id, client, slug, skills, description_en, description_id, goals_en, goals_id, image, gallery, sort_order)
VALUES 
(
    'Arsatraining Dashboard (CRM,HRIS, & ERP)',
    'Dashboard Arsatraining (CRM,HRIS, & ERP)',
    'PT Arsa Jaya Prima',
    'https://github.com/dhandynuzirwan/dashboard-mkt',
    ARRAY['Laravel 12', 'PHP 8.2', 'Bootstrap 5', 'API Integration', 'MySQL'],
    'A comprehensive enterprise dashboard developed to manage marketing, Customer Relationship Management (CRM), and Human Resource Information Systems (HRIS). This integrated solution centralizes data flow and administrative tasks.',
    'Dashboard perusahaan komprehensif yang dikembangkan untuk mengelola pemasaran, Customer Relationship Management (CRM), dan Human Resource Information Systems (HRIS). Solusi terintegrasi ini memusatkan alur data dan tugas administratif.',
    'To streamline business processes and integrate multiple enterprise systems into a single, cohesive platform, increasing overall operational efficiency by 40%.',
    'Untuk menyederhanakan proses bisnis dan mengintegrasikan berbagai sistem enterprise ke dalam satu platform yang terpadu, meningkatkan efisiensi operasional secara keseluruhan sebesar 40%.',
    '/images/work/arsatraining.dashboard2.png',
    ARRAY[
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-1.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-2.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-3.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-4.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-5.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-6.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-7.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-8.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-9.png',
        '/images/work/dashboard-arsatraining/dashboard-arsatraining-10.png'
    ],
    1
),
(
    'Landing Page Profile with Database for Ads (Unreleased)',
    'Halaman Profil dengan Database for Ads (Unreleased)',
    'PT Arsa Jaya Prima',
    'https://dhandynuzirwan.github.io/profile-arsa/',
    ARRAY['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
    'A highly optimized company profile landing page designed specifically to capture leads from digital advertising campaigns. Features a custom backend for direct lead tracking and database management.',
    'Halaman arahan (landing page) profil perusahaan yang sangat dioptimalkan dan dirancang khusus untuk menjaring prospek dari kampanye periklanan digital. Dilengkapi backend khusus untuk pelacakan prospek langsung dan manajemen database.',
    'Maximize ad conversion rates with a fast-loading interface and securely store lead information in a structured database for the sales team.',
    'Memaksimalkan rasio konversi iklan dengan antarmuka yang memuat cepat serta menyimpan informasi prospek secara aman di database terstruktur untuk tim penjualan.',
    '/images/work/profile-arsa.png',
    ARRAY[
        '/images/work/profile-ads/profile-ads-1.png',
        '/images/work/profile-ads/profile-ads-2.png',
        '/images/work/profile-ads/profile-ads-3.png',
        '/images/work/profile-ads/profile-ads-4.png',
        '/images/work/profile-ads/profile-ads-5.png',
        '/images/work/profile-ads/profile-ads-6.png'
    ],
    2
),
(
    'Mobile App Design - Panen Pintar',
    'Desain Aplikasi Seluler - Panen Pintar',
    'UI/UX Competition',
    'https://www.behance.net/gallery/237091071/Panen-Pintar-Smart-Farming-App',
    ARRAY['Figma', 'UI/UX Design', 'Prototyping', 'Design Thinking', 'User Research'],
    'Panen Pintar is a smart farming mobile application concept that won a national UI/UX competition. The app connects farmers with agricultural experts, provides weather insights, and offers marketplace features.',
    'Panen Pintar adalah konsep aplikasi seluler pertanian pintar yang memenangkan kompetisi UI/UX nasional. Aplikasi ini menghubungkan petani dengan pakar pertanian, memberikan wawasan cuaca, dan menawarkan fitur lokapasar (marketplace).',
    'Deliver an intuitive, accessible user experience for farmers while solving real-world agricultural supply chain issues through human-centered design.',
    'Menghadirkan pengalaman pengguna yang intuitif dan mudah diakses bagi para petani sembari menyelesaikan masalah rantai pasokan pertanian di dunia nyata melalui pendekatan desain yang berpusat pada manusia (human-centered design).',
    '/images/work/panen-pintar.png',
    ARRAY[
        '/images/work/panen-pintar/panen-pintar-1.png',
        '/images/work/panen-pintar/panen-pintar-2.png',
        '/images/work/panen-pintar/panen-pintar-3.png',
        '/images/work/panen-pintar/panen-pintar-4.png',
        '/images/work/panen-pintar/panen-pintar-5.png',
        '/images/work/panen-pintar/panen-pintar-6.png',
        '/images/work/panen-pintar/panen-pintar-7.png',
        '/images/work/panen-pintar/panen-pintar-8.png',
        '/images/work/panen-pintar/panen-pintar-9.png',
        '/images/work/panen-pintar/panen-pintar-10.png'
    ],
    3
),
(
    'Website & Dashboard Marketing',
    'Situs Web & Dashboard Marketing',
    'PT Arsa Jaya Prima',
    'https://www.arsatraining.com/',
    ARRAY['PHP 8.2', 'Tailwind CSS', 'Laravel 12', 'MySQL', 'API Integration', 'SEO Optimization'],
    'The official corporate website for PT Arsa Jaya Prima, paired with a robust marketing dashboard. Built using Laravel 12 and Tailwind CSS to deliver a fast and SEO-optimized platform.',
    'Situs web resmi perusahaan PT Arsa Jaya Prima, yang dipadukan dengan dashboard pemasaran yang tangguh. Dibangun menggunakan Laravel 12 dan Tailwind CSS untuk memberikan platform yang cepat dan dioptimalkan untuk SEO.',
    'Establish a strong digital presence for the company while providing the marketing team with powerful tools to track campaigns and manage content dynamically.',
    'Membangun kehadiran digital yang kuat bagi perusahaan sekaligus menyediakan alat yang mumpuni bagi tim pemasaran untuk melacak kampanye dan mengelola konten secara dinamis.',
    '/images/work/arsa-company.png',
    ARRAY[
        '/images/work/arsatraining-com/arsatraining-com-1.png',
        '/images/work/arsatraining-com/arsatraining-com-2.png',
        '/images/work/arsatraining-com/arsatraining-com-3.png',
        '/images/work/arsatraining-com/arsatraining-com-4.png',
        '/images/work/arsatraining-com/arsatraining-com-5.png',
        '/images/work/arsatraining-com/arsatraining-com-6.png',
        '/images/work/arsatraining-com/arsatraining-com-7.png',
        '/images/work/arsatraining-com/arsatraining-com-8.png'
    ],
    4
),
(
    'Management Information System',
    'Sistem Informasi Manajemen',
    'PT Total Indo Bangunusa',
    'https://github.com/dhandynuzirwan/total-indo-bangunusa',
    ARRAY['Laravel 12', 'PHP 8.2', 'Tailwind CSS', 'MySQL'],
    'A custom-built Management Information System (MIS) designed to handle the complex internal workflows, inventory tracking, and project management for a construction and building company.',
    'Sistem Informasi Manajemen (MIS) khusus yang dirancang untuk menangani alur kerja internal yang kompleks, pelacakan inventaris, dan manajemen proyek untuk perusahaan konstruksi dan bangunan.',
    'Digitize manual operational workflows, ensure real-time inventory tracking, and generate automated performance reports to aid executive decision-making.',
    'Mendigitalkan alur kerja operasional manual, memastikan pelacakan inventaris secara real-time, dan menghasilkan laporan kinerja otomatis untuk membantu pengambilan keputusan tingkat eksekutif.',
    '/images/work/total-indo-bangunusa.png',
    ARRAY['/images/work/total-indo-bangunusa.png'],
    5
),
(
    'Website Company Profile & Dashboard',
    'Situs Web & Dashboard',
    'CV. Duta Madinna Kubah',
    'https://github.com/dhandynuzirwan/duta-madinna-kubah',
    ARRAY['Laravel 11', 'Bootstrap 5', 'Vite.js', 'MySQL', 'PHP 8.2', 'JavaScript'],
    'A high-performance business website and administrative dashboard built with Laravel 11 and Vite.js, tailored for a company specializing in dome construction and manufacturing.',
    'Situs web profil perusahaan dan dashboard administratif yang dibangun menggunakan Laravel 11 dan Vite.js, disesuaikan khusus untuk perusahaan yang bergerak di bidang konstruksi dan manufaktur kubah.',
    'Provide a fast, responsive public storefront while offering a seamless backend interface for content and project management.',
    'Menyediakan etalase publik yang cepat dan responsif, sekaligus menawarkan antarmuka backend yang mulus untuk manajemen konten dan proyek.',
    '/images/work/duta-madinna.png',
    ARRAY['/images/work/duta-madinna.png'],
    6
),
(
    'Mobile App Design - Manna Kampus',
    'Desain Aplikasi Seluler - Manna Kampus',
    'Manna Kampus',
    'https://www.behance.net/gallery/240601835/Manna-Kampus-Supermarket-Mobile-App-UIUX',
    ARRAY['Figma', 'User Research', 'Wireframing', 'Design Thinking', 'Prototyping'],
    'A complete UI/UX overhaul and mobile app design concept for Manna Kampus Supermarket, focusing on improving the e-grocery shopping experience and user retention.',
    'Perombakan penuh UI/UX dan konsep desain aplikasi seluler untuk Supermarket Manna Kampus, dengan fokus pada peningkatan pengalaman belanja bahan makanan elektronik (e-grocery) dan retensi pengguna.',
    'Modernize the visual identity, simplify the checkout flow, and introduce gamification elements to increase user engagement and daily active users.',
    'Memodernisasi identitas visual, menyederhanakan alur pembayaran, dan memperkenalkan elemen gamifikasi untuk meningkatkan keterlibatan pengguna serta jumlah pengguna aktif harian.',
    '/images/work/manna-kampus.png',
    ARRAY['/images/work/manna-kampus.png'],
    7
);

-- Experiences Seed
INSERT INTO public.experiences (year, title, company, type, description_id, description_en, sort_order)
VALUES
(
    '2025 - Sekarang',
    'Fullstack Developer',
    'PT Arsa Jaya Prima',
    'Penuh Waktu',
    'Mengembangkan dan memelihara aplikasi web perusahaan, memastikan fungsionalitas dan desain responsif. Saya juga mengelola strategi SEO (Search Engine Optimization) teknis dan on-page untuk meningkatkan lalu lintas organik dan peringkat pencarian.',
    'Developing and maintaining the company''s web applications, ensuring functionality and responsive design. I also manage on-page and technical SEO (Search Engine Optimization) strategies to improve organic traffic and search rankings.',
    1
),
(
    'November 2024',
    'Tim Career Development Center',
    'BIMAWA UAD',
    'Paruh Waktu',
    'Mengelola aktivitas tim dan merancang konten media sosial menggunakan Figma.',
    'Managed team activities and designed social media content using Figma.',
    2
),
(
    'Sep 2024',
    'Junior Fullstack Developer',
    'PT Faltek Cahaya Indonesia - Semarang',
    'Magang',
    'Merancang dan mengembangkan sistem web manajemen keuangan untuk perusahaan kontraktor. Membuat wireframe, alur pengguna (user flow), dan purwarupa (prototype) high-fidelity di Figma.',
    'Designed and developed a financial management web system for a contractor company. Created wireframes, user flows, and high-fidelity prototypes in Figma.',
    3
),
(
    'Agustus 2024',
    'Panen Pintar - Juara 2',
    'Technology Days (Kompetisi UI/UX Tingkat Nasional)',
    'Kompetisi',
    'Merancang purwarupa (prototype) aplikasi seluler pertanian pintar menggunakan Figma. Melakukan riset pengguna, analisis kompetitor, dan identifikasi titik masalah (pain points).',
    'Designed a smart farming mobile app prototype using Figma. Conducted user research, competitor analysis, and pain point identification.',
    4
),
(
    'Mar 2024',
    'UI/UX Designer & Manajer Proyek',
    'PT Bias Promosindo Jaya',
    'Pekerja Lepas',
    'Memimpin tim dalam mengembangkan situs web profil perusahaan dari perencanaan hingga peluncuran. Merancang tata letak antarmuka (UI) yang responsif menggunakan Figma dan Bootstrap.',
    'Led the team in developing a company profile website from planning to deployment. Designed responsive UI layouts using Figma and Bootstrap.',
    5
),
(
    'Jan 2024',
    'Admin Media Sosial & Visual Designer',
    'Program Magister Pendidikan Matematika, UAD',
    'Paruh Waktu',
    'Merancang konten visual yang menarik, spanduk (banner), dan templat untuk media sosial menggunakan Figma. Menganalisis performa konten dan mengoptimalkan visual.',
    'Designed engaging visual content, banners, and templates for social media using Figma. Analyzed content performance and optimized visuals.',
    6
);

-- Education Seed
INSERT INTO public.education (title_en, title_id, description_en, description_id, sort_order)
VALUES
(
    'Universitas Ahmad Dahlan / 2021 - 2025',
    'Universitas Ahmad Dahlan / 2021 - 2025',
    'Department of Informatics, Faculty of Industrial Technology (GPA: 3.71/4.00)',
    'Program Studi Informatika, Fakultas Teknologi Industri (IPK: 3.71/4.00)',
    1
),
(
    'MSIB Batch 6, RevoU / 2024',
    'MSIB Angkatan 6, RevoU / 2024',
    'Data Analytics & Software Engineering with AI',
    'Analisis Data & Rekayasa Perangkat Lunak dengan AI',
    2
);

-- Skills Seed
INSERT INTO public.skills (name, icon, category, sort_order)
VALUES
('Laravel', '/images/home/education-skill/laravel.svg', 'backend', 1),
('React.js', '/images/home/education-skill/react.svg', 'frontend', 2),
('Next.js', '/images/home/education-skill/nextjs-icon.svg', 'frontend', 3),
('Tailwind CSS', '/images/home/education-skill/tailwind.svg', 'frontend', 4),
('Vite', '/images/home/education-skill/vite-icon.svg', 'tools', 5),
('Figma', '/images/home/education-skill/figma-icon.svg', 'design', 6);

-- Profile Settings Seed (Hero & About Me)
INSERT INTO public.profile_settings (
    hero_welcome_id,
    hero_welcome_en,
    hero_im_id,
    hero_im_en,
    hero_role,
    hero_desc_id,
    hero_desc_en,
    hero_image,
    about_grad_text_id,
    about_grad_text_en,
    about_grad_sub_id,
    about_grad_sub_en,
    about_paragraphs_id,
    about_paragraphs_en,
    about_image
)
SELECT
    'Selamat Datang di Portofolio Saya',
    'Welcome to my Portfolio',
    'Saya Dhandy',
    'I''m Dhandy',
    'Fullstack Developer & UI/UX Designer',
    'Full Stack Developer dengan spesialisasi pada Laravel, React.js, Next.js, dan Tailwind CSS. Berpengalaman membangun aplikasi web enterprise (HRIS, CRM, ERP), RESTful API, integrasi sistem, dan database relasional terukur. Memiliki gairah untuk mengembangkan aplikasi yang efisien dan ramah pengguna dengan pondasi kuat di pengembangan backend dan desain UI/UX.',
    'Full Stack Developer specializing in Laravel, React.js, Next.js, and Tailwind CSS. Experienced in building enterprise web applications (HRIS, CRM, ERP), RESTful APIs, system integrations, and scalable relational databases. Passionate about developing efficient, user-friendly applications with a strong foundation in backend development and UI/UX design.',
    '/images/home/banner/banner-dhandy.png',
    'Lulusan Informatika dari Universitas Ahmad Dahlan (IPK: 3.71 / 4.00)',
    'Informatics Graduate from Ahmad Dahlan University (GPA: 3.71 / 4.00)',
    'dengan rekam jejak yang kuat dalam Rekayasa Perangkat Lunak dan Desain UI/UX.',
    'with a strong background in Software Engineering and UI/UX Design.',
    ARRAY[
        'Saya adalah seorang Full Stack Developer dengan pengalaman membangun aplikasi web end-to-end, sistem enterprise, dan solusi backend terukur menggunakan Laravel, PHP, React, JavaScript, dan Tailwind CSS. Saya berspesialisasi dalam mengembangkan Sistem Manajemen Perusahaan Terintegrasi, termasuk HRIS, CRM, dan ERP, dengan merancang RESTful API yang efisien, mengintegrasikan data antar sistem, dan membangun basis data relasional yang mendukung proses bisnis kompleks.',
        'Saya memiliki pengalaman langsung dalam pengembangan backend, implementasi fitur, pemecahan masalah (troubleshooting), perbaikan bug, pengoptimalan performa aplikasi, dan kolaborasi pengembangan perangkat lunak menggunakan Git. Saya sangat menyukai penulisan kode yang bersih, mudah dikelola, serta membangun aplikasi yang aman dan terukur demi memberikan nilai bisnis yang handal.',
        'Selain pengembangan backend, saya juga memiliki pondasi kuat dalam pengembangan frontend dan prinsip-prinsip UI/UX. Pengalaman saya sebagai juara kompetisi desain UI/UX tingkat nasional memungkinkan saya menciptakan aplikasi yang tidak hanya kuat secara teknis tetapi juga intuitif, aksesibel, dan mudah digunakan.',
        'Selain keahlian teknis, saya aktif mengembangkan keterampilan kepemimpinan, komunikasi, dan kerja sama tim melalui peran sebagai Asisten Dosen, Asisten Laboratorium, staf administrasi universitas, serta anggota aktif Himpunan Mahasiswa Informatika. Pengalaman ini memperkuat kemampuan saya untuk berkolaborasi dalam tim multidisiplin, memecahkan masalah secara efektif, dan bertanggung jawab penuh atas proyek dari tahap perencanaan hingga peluncuran.',
        'Saya selalu antusias untuk mempelajari teknologi baru, menghadapi tantangan, dan berkontribusi dalam membangun solusi perangkat lunak berdampak yang meningkatkan proses bisnis maupun pengalaman pengguna.'
    ],
    ARRAY[
        'I am a Full Stack Developer with experience building end-to-end web applications, enterprise systems, and scalable backend solutions using Laravel, PHP, React, JavaScript, and Tailwind CSS. I specialize in developing Integrated Enterprise Management Systems, including HRIS, CRM, and ERP, by designing efficient RESTful APIs, integrating data across multiple systems, and building relational databases that support complex business processes.',
        'I have hands-on experience in backend development, feature implementation, troubleshooting, bug fixing, application performance optimization, and collaborative software development using Git. I am passionate about writing clean, maintainable code and building secure, scalable applications that deliver reliable business value.',
        'Beyond backend development, I also have a solid foundation in frontend development and UI/UX principles. My experience as a national UI/UX design competition winner enables me to create applications that are not only technically robust but also intuitive, accessible, and user-friendly.',
        'In addition to technical expertise, I actively developed leadership, communication, and teamwork skills through roles as a Teaching Assistant, Laboratory Assistant, university administrative staff, and an active member of the Informatics Student Association. These experiences strengthened my ability to collaborate within multidisciplinary teams, solve problems effectively, and take ownership of projects from planning to deployment.',
        'I am always eager to learn new technologies, embrace challenges, and contribute to building impactful software solutions that improve business processes and user experiences.'
    ],
    '/images/home/about-me/wisuda.JPG'
WHERE NOT EXISTS (SELECT 1 FROM public.profile_settings);
