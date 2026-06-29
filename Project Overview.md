# Project Docs — Flowbites Marketplace

**সম্পূর্ণ বাংলা প্রজেক্ট ডকুমেন্টেশন**

**তৈরির তারিখ:** ২০২৬-০৬-২৫  
**প্রজেক্ট স্ট্যাটাস:** সক্রিয় উন্নয়নে (MVP রেডিনেস পর্যায়ে)

---

## 📋 সূচিপত্র

1. [প্রজেক্ট পরিচিতি](#১-প্রজেক্ট-পরিচিতি)
2. [টেকনোলজি স্ট্যাক](#২-টেকনোলজি-স্ট্যাক)
3. [সিস্টেম আর্কিটেকচার](#৩-সিস্টেম-আর্কিটেকচার)
4. [ফোল্ডার স্ট্রাকচার](#৪-ফোল্ডার-স্ট্রাকচার)
5. [ইউজার রোলসমূহ](#৫-ইউজার-রোলসমূহ)
6. [মডিউল ও ফিচারসমূহ](#৬-মডিউল-ও-ফিচারসমূহ)
7. [API এন্ডপয়েন্ট সারসংক্ষেপ](#৭-api-এন্ডপয়েন্ট-সারসংক্ষেপ)
8. [চেকআউট ও পেমেন্ট ফ্লো](#৮-চেকআউট-ও-পেমেন্ট-ফ্লো)
9. [সিকিউরিটি বৈশিষ্ট্য](#৯-সিকিউরিটি-বৈশিষ্ট্য)
10. [ডিজাইন সিস্টেম](#১০-ডিজাইন-সিস্টেম)
11. [ডেভেলপমেন্ট সেটআপ](#১১-ডেভেলপমেন্ট-সেটআপ)
12. [পরিবেশ ভেরিয়েবল](#১২-পরিবেশ-ভেরিয়েবল)
13. [টেস্টিং](#১৩-টেস্টিং)
14. [ডিপ্লয়মেন্ট](#১৪-ডিপ্লয়মেন্ট)
15. [AI এজেন্টদের দায়িত্ব](#১৫-ai-এজেন্টদের-দায়িত্ব)
16. [কন্ট্রিবিউশন গাইড](#১৬-কন্ট্রিবিউশন-গাইড)
17. [বর্তমান অবস্থা ও পরবর্তী পদক্ষেপ](#১৭-বর্তমান-অবস্থা-ও-পরবর্তী-পদক্ষেপ)

---

## ১. প্রজেক্ট পরিচিতি

**Flowbites Marketplace** হলো একটি ডিজিটাল টেমপ্লেট ও সার্ভিস মার্কেটপ্লেস। এখানে ক্রিয়েটররা Webflow, Framer ও Wix টেমপ্লেট এবং ডিজাইন সার্ভিস বিক্রি করতে পারেন, আর বায়াররা সেগুলো কিনতে পারেন।

### মূল উদ্দেশ্য

- **ক্রিয়েটরদের জন্য:** নিজের টেমপ্লেট ও সার্ভিস বিক্রি করার একটি প্ল্যাটফর্ম
- **বায়ারদের জন্য:** মানসম্পন্ন ওয়েব টেমপ্লেট সহজে কিনে ডাউনলোড করার জায়গা
- **অ্যাডমিনদের জন্য:** পুরো প্ল্যাটফর্ম পরিচালনা, মডারেশন ও মনিটরিং এর ড্যাশবোর্ড

### কোর ফিচারসমূহ

- JWT ভিত্তিক অথেন্টিকেশন (Access + Refresh Token)
- বায়ার, ক্রিয়েটর, অ্যাডমিন ও সুপার অ্যাডমিন রোল
- টেমপ্লেট আপলোড, মডারেশন, পাবলিশিং এবং ভার্সন হিস্ট্রি
- Stripe Checkout ও Stripe Connect ক্রিয়েটর পেআউট
- কুপন/ডিসকাউন্ট, রিফান্ড, রিভিউ, উইশলিস্ট, ফলো, নোটিফিকেশন
- ক্রিয়েটর অনবোর্ডিং ও ভেরিফিকেশন ওয়ার্কফ্লো
- ব্লগ, UI Shots, ক্যাটাগরি/ট্যাগ, সাইটম্যাপ এন্ডপয়েন্ট
- সাপোর্ট টিকেট, কন্টেন্ট রিপোর্ট, অডিট লগ

---

## ২. টেকনোলজি স্ট্যাক

| স্তর | প্রযুক্তি |
|------|-----------|
| **ফ্রন্টএন্ড** | Next.js 16 (App Router), React 18, TypeScript, Tailwind CSS |
| **স্টেট ম্যানেজমেন্ট** | Zustand |
| **HTTP ক্লায়েন্ট** | Axios |
| **ফর্ম ভ্যালিডেশন** | Zod + React Hook Form |
| **ব্যাকএন্ড** | Express.js, Node.js 20+, ES Modules |
| **ডেটাবেস** | MongoDB + Mongoose |
| **পেমেন্ট** | Stripe Checkout + Stripe Connect |
| **ইমেইল** | Resend API (ডেভেলপমেন্টে কনসোল ফলব্যাক) |
| **ফাইল স্টোরেজ** | Cloudinary (লোকাল ফলব্যাক সহ) |
| **অথেন্টিকেশন** | JWT (Access + Refresh Token), bcrypt |
| **DevOps** | Docker, Docker Compose, Nginx, GitHub Actions |
| **সিকিউরিটি** | Helmet, CORS, Rate Limiting, NoSQL Injection Prevention, CSRF |
| **আইকন** | Lucide React |
| **ফন্ট** | Inter (বডি), Manrope (হেডিং), JetBrains Mono (কোড) |


## ৩. সিস্টেম আর্কিটেকচার

[ ব্রাউজার / মোবাইল ওয়েব ]
           |
           v
[ Next.js 16 App Router ]     ← ফ্রন্টএন্ড (next-client/)
           |
           | HTTP /api/* এবং /uploads/* রিকোয়েস্ট
           v
[ Express.js API Server ]     ← ব্যাকএন্ড (server/)
    |         |         |
    |         |         +--→ [ Resend ]      (ইমেইল পাঠানো)
    |         +-----------→ [ Cloudinary ]   (ছবি/ফাইল স্টোরেজ)
    +---------------------→ [ Stripe ]       (পেমেন্ট, পেআউট)
              |
              v
         [ MongoDB ]          (ডেটাবেস)
         
### ডেভেলপমেন্ট পরিবেশ (Docker Compose Dev)

ইন্টারনেট / লোকালহোস্ট
    |
    v
[ Next.js Client :3000 ]
[ Express API    :5000 ]
[ MongoDB        :27017 ]
[ Mongo Express  :8081 ]  ← ডেভেলপমেন্টে DB UI

### প্রোডাকশন পরিবেশ (Docker Compose)

ইন্টারনেট
    |
    v
[ Nginx :80/:443 ]
    |── /api/*, /uploads/* ──→ [ API কন্টেইনার :5000 ]
    |── বাকি সব ──────────→ [ Client কন্টেইনার :3000 ]

[ API ] ←──→ [ MongoDB ]
[ Certbot ] → TLS সার্টিফিকেট ম্যানেজ করে

## ৪. ফোল্ডার স্ট্রাকচার

flowbites-marketplace-app-main/
│
├── server/                          ← ব্যাকএন্ড (Express.js)
│   ├── src/
│   │   ├── modules/                 ← ২৭+ বিজনেস লজিক মডিউল
│   │   │   ├── auth/                ← লগইন, রেজিস্ট্রেশন, JWT, টোকেন
│   │   │   ├── users/               ← ইউজার প্রোফাইল, সেটিংস
│   │   │   ├── templates/           ← টেমপ্লেট CRUD, ভার্সনিং, সার্চ
│   │   │   ├── creators/            ← ক্রিয়েটর অনবোর্ডিং, Stripe Connect, আয়
│   │   │   ├── orders/              ← অর্ডার ম্যানেজমেন্ট
│   │   │   ├── checkout/            ← Stripe চেকআউট ও ওয়েবহুক
│   │   │   ├── downloads/           ← লাইসেন্স ও ডাউনলোড
│   │   │   ├── reviews/             ← রিভিউ ও রেটিং
│   │   │   ├── services/            ← ফ্রিল্যান্স সার্ভিস প্যাকেজ ও অর্ডার
│   │   │   ├── notifications/       ← নোটিফিকেশন সিস্টেম
│   │   │   ├── followers/           ← ফলো/আনফলো
│   │   │   ├── wishlists/           ← উইশলিস্ট
│   │   │   ├── coupons/             ← কুপন কোড
│   │   │   ├── refunds/             ← রিফান্ড সিস্টেম
│   │   │   ├── withdrawals/         ← ক্রিয়েটর পেআউট
│   │   │   ├── tickets/             ← সাপোর্ট টিকেট
│   │   │   ├── reports/             ← কন্টেন্ট রিপোর্ট
│   │   │   ├── blog/                ← ব্লগ পোস্ট
│   │   │   ├── categories/          ← টেমপ্লেট ক্যাটাগরি
│   │   │   ├── admin/               ← অ্যাডমিন ড্যাশবোর্ড ও ইউজার ম্যানেজমেন্ট
│   │   │   ├── audit/               ← অডিট লগ
│   │   │   ├── analytics/           ← অ্যানালিটিক্স
│   │   │   ├── ui-shorts/           ← UI ইন্সপিরেশন শটস
│   │   │   ├── messaging/           ← মেসেজিং / কনভার্সেশন
│   │   │   ├── careers/             ← ক্যারিয়ার পেজ
│   │   │   ├── sitemap/             ← সাইটম্যাপ এন্ডপয়েন্ট
│   │   │   └── config/              ← DB-ভিত্তিক অ্যাপ কনফিগ
│   │   ├── middleware/              ← Auth, Upload, Rate Limit, Sanitize, CSRF
│   │   ├── config/                  ← Stripe, Cloudinary, DB কনফিগ
│   │   ├── services/                ← Email সার্ভিস
│   │   └── jobs/                    ← Cron জবস (cleanup)
│   ├── tests/                       ← ইন্টিগ্রেশন টেস্ট
│   └── uploads/                     ← লোকাল আপলোড ফলব্যাক
│
├── next-client/                     ← ফ্রন্টএন্ড (Next.js)
│   ├── app/                         ← Next.js App Router পেজ
│   │   ├── (public)/                ← পাবলিক পেজ (টেমপ্লেট, সার্ভিস, ক্রিয়েটর)
│   │   ├── (auth)/                  ← অথ পেজ (লগইন, রেজিস্টার, ফরগট পাসওয়ার্ড)
│   │   ├── (dashboard)/             ← ড্যাশবোর্ড (অ্যাডমিন, ক্রিয়েটর, বায়ার)
│   │   ├── (static)/                ← স্ট্যাটিক পেজ (About, Terms, FAQ)
│   │   ├── checkout/                ← চেকআউট পেজ
│   │   ├── service-orders/          ← সার্ভিস অর্ডার পেজ
│   │   ├── settings/                ← সেটিংস পেজ
│   │   └── layout.tsx               ← রুট লেআউট
│   └── src/
│       ├── modules/                 ← ১৬+ ফিচার মডিউল (UI + সার্ভিস)
│       ├── design-system/           ← রিইউজেবল UI কম্পোনেন্ট
│       ├── components/              ← শেয়ার্ড কম্পোনেন্ট (Header, Footer)
│       ├── hooks/                   ← কাস্টম React হুক
│       ├── stores/                  ← Zustand স্টোর (Auth, Cart)
│       ├── lib/
│       │   ├── api/                 ← Axios ক্লায়েন্ট ও SSR fetcher
│       │   └── validations/         ← Zod ফর্ম স্কিমা
│       ├── types/index.ts           ← সব TypeScript টাইপ
│       └── styles/                  ← গ্লোবাল স্টাইল
│
├── docs/                            ← টেকনিক্যাল ডকুমেন্টেশন
│   ├── api-reference.md
│   ├── architecture.md
│   ├── data-migration-guide.md
│   ├── database-indexes.md
│   ├── deployment-guide.md
│   ├── docker-review.md
│   ├── monitoring-guide.md
│   └── security-audit.md
│
├── scripts/                         ← মাইগ্রেশন ও হেলথ চেক স্ক্রিপ্ট
├── docker-compose.dev.yml           ← ডেভেলপমেন্ট Docker কনফিগ
├── docker-compose.yml               ← প্রোডাকশন Docker কনফিগ
├── Dockerfile                       ← মাল্টি-স্টেজ প্রোডাকশন ইমেজ
├── nginx.conf                       ← রিভার্স প্রক্সি কনফিগ
├── deploy.sh                        ← প্রোডাকশন ডিপ্লয় হেলপার
└── .github/workflows/               ← CI/CD পাইপলাইন

## ৫. ইউজার রোলসমূহ

### ৫.১ বায়ার (Buyer)
- টেমপ্লেট ও সার্ভিস ব্রাউজ ও কিনতে পারে
- Stripe দিয়ে পেমেন্ট করতে পারে
- কেনা টেমপ্লেট ডাউনলোড করতে পারে
- রিভিউ ও রেটিং দিতে পারে
- রিফান্ড রিকোয়েস্ট করতে পারে
- উইশলিস্টে টেমপ্লেট সেভ করতে পারে
- ক্রিয়েটরকে ফলো করতে পারে
- সাপোর্ট টিকেট তৈরি করতে পারে
- কন্টেন্ট রিপোর্ট করতে পারে

### ৫.২ ক্রিয়েটর (Creator)
- অনবোর্ডিং প্রক্রিয়া সম্পন্ন করে ক্রিয়েটর হতে পারে (অ্যাডমিন অ্যাপ্রুভাল লাগে)
- টেমপ্লেট আপলোড ও বিক্রি করতে পারে
- সার্ভিস অফার করতে পারে
- Stripe Connect এর মাধ্যমে পেআউট পেতে পারে
- নিজের উপার্জন ও অ্যানালিটিক্স দেখতে পারে
- টেমপ্লেটের নতুন ভার্সন পাবলিশ করতে পারে
- উইথড্রয়াল রিকোয়েস্ট করতে পারে

### ৫.৩ অ্যাডমিন / সুপার অ্যাডমিন (Admin / Super Admin)
- প্ল্যাটফর্মের সব কিছু ম্যানেজ করতে পারে
- ক্রিয়েটর অ্যাপ্লিকেশন অ্যাপ্রুভ/রিজেক্ট করতে পারে
- টেমপ্লেট মডারেট করতে পারে
- রিফান্ড অ্যাপ্রুভ/রিজেক্ট করতে পারে
- রিভিউ মডারেট করতে পারে
- ইউজার ম্যানেজমেন্ট (ব্যান/আনব্যান, রোল পরিবর্তন)
- সাপোর্ট টিকেট ম্যানেজ করতে পারে
- কন্টেন্ট রিপোর্ট রিভিউ করতে পারে
- উইথড্রয়াল অ্যাপ্রুভ/রিজেক্ট করতে পারে
- কুপন তৈরি ও ম্যানেজ করতে পারে
- ড্যাশবোর্ড স্ট্যাটিস্টিক্স ও অডিট লগ দেখতে পারে

## ৬. মডিউল ও ফিচারসমূহ

### ব্যাকএন্ড মডিউলসমূহ (২৭টি)

| মডিউল | মূল কাজ |
|--------|---------|
| `auth` | রেজিস্ট্রেশন, লগইন, রিফ্রেশ, লগআউট, পাসওয়ার্ড রিসেট, ইমেইল ভেরিফিকেশন |
| `users` | ইউজার প্রোফাইল, সেটিংস, ইমেইল প্রেফারেন্স |
| `templates` | টেমপ্লেট CRUD, ব্রাউজ, সার্চ, মডারেশন |
| `templates/templateVersion` | টেমপ্লেট ভার্সন হিস্ট্রি |
| `categories` | ক্যাটাগরি ও ট্যাগ ম্যানেজমেন্ট |
| `creators` | ক্রিয়েটর প্রোফাইল, অনবোর্ডিং, Stripe Connect, আয় |
| `orders` | অর্ডার ম্যানেজমেন্ট |
| `checkout` | Stripe চেকআউট সেশন ও ওয়েবহুক |
| `downloads` | লাইসেন্স ও ডাউনলোড টোকেন |
| `reviews` | রিভিউ ও রেটিং |
| `services` | সার্ভিস প্যাকেজ ও অর্ডার |
| `notifications` | ইন-অ্যাপ নোটিফিকেশন |
| `followers` | ফলো/আনফলো |
| `wishlists` | উইশলিস্ট |
| `coupons` | কুপন কোড |
| `refunds` | রিফান্ড রিকোয়েস্ট |
| `withdrawals` | ক্রিয়েটর উইথড্রয়াল |
| `tickets` | সাপোর্ট টিকেট |
| `reports` | কন্টেন্ট রিপোর্ট |
| `blog` | ব্লগ পোস্ট |
| `ui-shorts` | UI ইন্সপিরেশন শটস |
| `admin` | অ্যাডমিন ড্যাশবোর্ড স্ট্যাটস |
| `admin/userManagement` | ইউজার ব্যান/আনব্যান, রোল পরিবর্তন |
| `admin/audit` | অডিট লগ |
| `analytics` | অ্যানালিটিক্স |
| `messaging` | কনভার্সেশন |
| `careers` | ক্যারিয়ার পেজ |
| `config` | DB-ভিত্তিক অ্যাপ কনফিগ |
| `sitemap` | সাইটম্যাপ |

### ফ্রন্টএন্ড মডিউলসমূহ (১৬টি)

| মডিউল | মূল কাজ |
|--------|---------|
| `auth` | লগইন, রেজিস্টার, ফরগট পাসওয়ার্ড ফর্ম |
| `templates` | টেমপ্লেট লিস্টিং, ডিটেইল, সার্চ |
| `creators` | ক্রিয়েটর প্রোফাইল, ফলো বাটন |
| `services` | সার্ভিস মার্কেটপ্লেস |
| `checkout` | চেকআউট ফ্লো, কুপন ইনপুট |
| `dashboard/admin` | অ্যাডমিন ড্যাশবোর্ড |
| `dashboard/buyer` | বায়ার ড্যাশবোর্ড |
| `dashboard/creator` | ক্রিয়েটর ড্যাশবোর্ড |
| `reviews` | রিভিউ কম্পোনেন্ট |
| `notifications` | নোটিফিকেশন বেল ও লিস্ট |
| `wishlists` | উইশলিস্ট বাটন ও ভিউ |
| `settings` | ইউজার সেটিংস |
| `tickets` | সাপোর্ট টিকেট UI |
| `reports` | কন্টেন্ট রিপোর্ট UI |
| `blog` | ব্লগ পেজ |
| `ui-shorts` | UI শটস ফিড |
| `home` | হোমপেজ সেকশন |

## ৭. API এন্ডপয়েন্ট সারসংক্ষেপ

সব রাউট `/api` প্রিফিক্স সহ কাজ করে:

| রাউট | বিবরণ |
|------|--------|
| `/api/auth` | লগইন, রেজিস্ট্রেশন, রিফ্রেশ, লগআউট, পাসওয়ার্ড রিসেট |
| `/api/templates` | টেমপ্লেট CRUD, সার্চ, ব্রাউজ |
| `/api/templates/:id/versions` | টেমপ্লেট ভার্সন হিস্ট্রি |
| `/api/categories` | ক্যাটাগরি লিস্ট |
| `/api/creators` | ক্রিয়েটর প্রোফাইল, Stripe Connect |
| `/api/earnings` | ক্রিয়েটর উপার্জন |
| `/api/orders` | অর্ডার ম্যানেজমেন্ট |
| `/api/checkout` | Stripe চেকআউট সেশন |
| `/api/webhooks` | Stripe ওয়েবহুক |
| `/api/downloads` | লাইসেন্স ও ডাউনলোড |
| `/api/reviews` | রিভিউ ও রেটিং |
| `/api/services` | ফ্রিল্যান্স সার্ভিস |
| `/api/notifications` | নোটিফিকেশন |
| `/api/followers` | ফলো/আনফলো |
| `/api/wishlists` | উইশলিস্ট |
| `/api/coupons` | কুপন কোড |
| `/api/refunds` | রিফান্ড রিকোয়েস্ট |
| `/api/settings` | ইউজার সেটিংস |
| `/api/withdrawals` | ক্রিয়েটর পেআউট |
| `/api/tickets` | সাপোর্ট টিকেট |
| `/api/reports` | কন্টেন্ট রিপোর্ট |
| `/api/ui-shorts` | UI ইন্সপিরেশন শটস |
| `/api/blog` | ব্লগ পোস্ট |
| `/api/admin` | অ্যাডমিন ড্যাশবোর্ড স্ট্যাটস |
| `/api/admin/users` | অ্যাডমিন ইউজার ম্যানেজমেন্ট |
| `/api/admin/audit` | অডিট লগ |
| `/api/analytics` | অ্যানালিটিক্স |
| `/api/search` | গ্লোবাল সার্চ + অটোকমপ্লিট |
| `/api/conversations` | মেসেজিং |
| `/api/careers` | ক্যারিয়ার |
| `/api/sitemap.xml` | সাইটম্যাপ |

## ৮. চেকআউট ও পেমেন্ট ফ্লো

বায়ার → POST /api/checkout/template
           ↓
    Stripe চেকআউট সেশন তৈরি
           ↓
    বায়ার Stripe পেমেন্ট পেজে যায়
           ↓
    পেমেন্ট সফল হলে Stripe Webhook পাঠায়
           ↓
    সার্ভার webhook signature যাচাই করে
           ↓
    অর্ডার তৈরি → লাইসেন্স তৈরি → ডাউনলোড অ্যাক্টিভ
           ↓
    ক্রিয়েটরকে Stripe Transfer পাঠানো (Stripe Connect)
           ↓
    কনফার্মেশন ইমেইল পাঠানো (বায়ার + ক্রিয়েটর)
           ↓
    নোটিফিকেশন তৈরি
    
## ৯. সিকিউরিটি বৈশিষ্ট্য

| বৈশিষ্ট্য | বিবরণ |
|-----------|--------|
| **JWT** | Access Token (স্বল্পমেয়াদী) + Refresh Token (দীর্ঘমেয়াদী) |
| **HttpOnly Cookie** | Access Token httpOnly কুকিতে সংরক্ষিত |
| **bcrypt** | পাসওয়ার্ড হ্যাশিং |
| **Token Hashing** | Refresh Token SHA-256 দিয়ে হ্যাশ করে ডেটাবেসে রাখা |
| **Rate Limiting** | API রেট লিমিট, Auth brute-force সুরক্ষা |
| **Helmet** | HTTP সিকিউরিটি হেডার |
| **CORS** | শুধু অনুমোদিত অরিজিন |
| **CSRF Protection** | Origin/Referer যাচাই |
| **Zod Validation** | সব ইনপুট ভ্যালিডেশন |
| **NoSQL Injection** | Mongoose sanitization middleware |
| **MIME Validation** | আপলোড ফাইলের MIME টাইপ যাচাই |
| **Webhook Verification** | Stripe webhook signature যাচাই |
| **Role-Based Auth** | buyer, creator, admin, super_admin রোল |

## ১০. ডিজাইন সিস্টেম

`@/design-system` থেকে ইম্পোর্ট করা হয়:

| কম্পোনেন্ট | ব্যবহার |
|-----------|---------|
| `Button` | primary, secondary, outline, ghost, danger ভেরিয়েন্ট |
| `Badge` | success, warning, error, info, neutral ভেরিয়েন্ট |
| `Card` | ইমেজ, কন্টেন্ট, টাইটেল, ডেসক্রিপশন সহ |
| `Input` | লেবেল, এরর, আইকন সহ |
| `Modal` | sm, md, lg, xl সাইজ |

**কালার থিম:**
- **Primary (Sky Blue)** → অ্যাকশন, লিংক
- **Secondary (Purple)** → অ্যাকসেন্ট, ক্রিয়েটর ব্যাজ
- **Neutral (Gray)** → টেক্সট, বর্ডার
- **Success (Green)** → পজিটিভ স্টেট
- **Warning (Amber)** → সতর্কতা
- **Error (Red)** → ভুল
- **Info (Blue)** → তথ্য

**টাইপোগ্রাফি:**
- **Inter** → বডি, নেভিগেশন, বাটন, ফর্ম
- **Manrope** → হেডিং, কার্ড টাইটেল
- **JetBrains Mono** → লাইসেন্স কি, ডাউনলোড টোকেন

## ১১. ডেভেলপমেন্ট সেটআপ

### পূর্বশর্ত
- Node.js 20+
- npm 10+
- MongoDB (লোকাল) অথবা Docker

### Docker দিয়ে চালানো (সহজ পদ্ধতি)

```bash
# রেপো ক্লোন করুন
git clone <repo-url>
cd flowbites-marketplace-app-main

# Docker দিয়ে চালান (ডেভেলপমেন্ট)
docker compose -f docker-compose.dev.yml up --build

**সার্ভিসসমূহ:**
- Client: `http://localhost:3000`
- API: `http://localhost:5000`
- MongoDB: `localhost:27017`
- Mongo Express: `http://localhost:8081`

### ম্যানুয়ালি চালানো

```bash
# ব্যাকএন্ড
cd server
npm install
cp .env.example .env
npm run dev      # http://localhost:5000

# ফ্রন্টএন্ড (নতুন টার্মিনালে)
cd next-client
npm install
cp .env.example .env.local
npm run dev      # http://localhost:3000
```

### সিড ডেটা (ঐচ্ছিক)

```bash
cd server
npm run seed
npm run seed:extras

## ১২. পরিবেশ ভেরিয়েবল

### Server (`server/.env`)

```env
NODE_ENV=production
PORT=5001

# Database
MONGODB_URI=mongodb://localhost:27017/flowbites-marketplace

# JWT Secrets
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Stripe
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret
STRIPE_PLATFORM_FEE_PERCENT=20
STRIPE_CONNECT_CLIENT_ID=ca_your_client_id

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
ALLOWED_FILE_TYPES=.zip,.jpg,.jpeg,.png,.gif,.webp,.svg

# Download
DOWNLOAD_TOKEN_EXPIRES_MINUTES=60

# URLs
CLIENT_URL=https://flowbites.com
SITE_URL=https://flowbites.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email
RESEND_API_KEY=re_your_key
FROM_EMAIL=noreply@flowbites.com
FROM_NAME=Flowbites Marketplace
```

### Client (`next-client/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_UPLOADS_URL=http://localhost:5000/uploads
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
API_INTERNAL_URL=http://server:5000/api
```

---

## ১৩. টেস্টিং

### Backend Integration Tests

```bash
cd server
npm test
# CI mode
npm run test:ci
```

### Frontend Build & Lint

```bash
cd next-client
npm run build
npm run lint
```

### E2E Tests

```bash
cd next-client
npx playwright test
```

### Root-Level Commands

```bash
# সব টেস্ট
npm test

# Docker দিয়ে ডেভেলপমেন্ট
npm run dev

# লোকাল দুই সার্ভার একসাথে
npm run dev:local
```

---

## ১৪. ডিপ্লয়মেন্ট

### প্রোডাকশন এনভায়রনমেন্ট সেটআপ

```bash
# .env.production তৈরি করুন
cp .env.production.example .env.production
# সব সিক্রেট পূরণ করুন

# ডিপ্লয় করুন
./deploy.sh
# অথবা
-docker compose --env-file .env.production up -d --build
```

### প্রোডাকশন স্ট্যাক

- **Nginx** → রিভার্স প্রক্সি + SSL টার্মিনেশন
- **API Container** → Express.js (:5000)
- **Client Container** → Next.js SSR (:3000)
- **MongoDB Container** → (:27017)
- **Certbot** → Let's Encrypt অটো রিনিউ

### Health Checks

- API: `GET /health`
- Nginx/client: কনফিগার্ড ডোমেইনে রিচেবল

---

## ১৫. AI এজেন্টদের দায়িত্ব

এই প্রজেক্টে ৪টি AI এজেন্ট মিলে কাজ করছে, প্রতিটির আলাদা দায়িত্ব রয়েছে।

### ১৫.১ Claude Code — ব্যাকএন্ড লিড + আর্কিটেক্ট

**ভূমিকা:** ব্যাকএন্ড ডেভেলপমেন্ট, আর্কিটেকচার সিদ্ধান্ত, TypeScript টাইপ সংজ্ঞায়ন

**মালিকানার ক্ষেত্র:**
- `server/src/modules/` — সব বিজনেস লজিক
- `next-client/src/types/index.ts` — সব TypeScript ইন্টারফেস

**কী কী করেছে:**
- Express.js সার্ভার সেটআপ (২৭+ মডিউল)
- MongoDB Mongoose মডেল তৈরি
- JWT অথেন্টিকেশন সিস্টেম (Access + Refresh Token)
- Stripe পেমেন্ট ইন্টিগ্রেশন (Checkout + Connect)
- ইমেইল সার্ভিস (Resend API)
- Cloudinary ফাইল আপলোড
- রিভিউ ও রেটিং সিস্টেম
- নোটিফিকেশন সিস্টেম
- ফলোয়ার সিস্টেম
- উইশলিস্ট
- রিফান্ড সিস্টেম
- ক্রিয়েটর উইথড্রয়াল/পেআউট
- সাপোর্ট টিকেট সিস্টেম
- কন্টেন্ট রিপোর্ট সিস্টেম
- ব্লগ সিস্টেম
- UI শটস ফিচার
- সার্চ ও অটোকমপ্লিট
- অ্যাডমিন ইউজার ম্যানেজমেন্ট
- অডিট লগ
- গ্লোবাল সার্চ ও অটোকমপ্লিট
- সিকিউরিটি ফিক্স (httpOnly cookie, token hashing, MIME validation, coupon race condition, CSRF)

**নিয়ম:**
- অন্য এজেন্টরা `server/src/modules/` এবং `types/index.ts` টাচ করবে না

---

### ১৫.২ Kimi Code — ফ্রন্টএন্ড UI ডেভেলপার

**ভূমিকা:** Next.js UI কম্পোনেন্ট তৈরি, ড্যাশবোর্ড ভিউ, পেজ রাউটিং

**মালিকানার ক্ষেত্র:**
- `next-client/src/modules/*/components/` — সব UI কম্পোনেন্ট
- `next-client/src/stores/` — Zustand স্টোর
- `next-client/src/design-system/` — ডিজাইন সিস্টেম
- `next-client/app/` — Next.js পেজ রাউট

**কাজের ক্ষেত্র:**
- রিভিউ UI (StarRating, ReviewCard, ReviewForm, ReviewList)
- SearchBar কম্পোনেন্ট
- ক্রিয়েটর Analytics Dashboard
- রিফান্ড রিকোয়েস্ট Modal
- অ্যাডমিন রিভিউ Moderation
- Notification Bell ও Notification List
- Wishlist Button ও Wishlist View
- Coupon/Discount Code UI
- Creator Follow/Unfollow UI
- Template Version History UI
- Admin Dashboard Stats Overview
- Creator Earnings Dashboard
- User Settings Page
- Admin User Management
- Support Ticket System UI
- Content Reporting UI
- Creator Withdrawal/Payout UI
- Mobile Responsive Fixes

**নিয়ম:**
- `server/` ডিরেক্টরি স্পর্শ করবে না
- নতুন API এন্ডপয়েন্ট তৈরি করবে না
- `types/index.ts` মডিফাই করবে না
- design-system এর কম্পোনেন্ট ব্যবহার করবে

---

### ১৫.৩ Copilot — ফ্রন্টএন্ড ইনফ্রাস্ট্রাকচার

**ভূমিকা:** ফ্রন্টএন্ড API সার্ভিস ফাইল, কাস্টম হুক, ফর্ম ভ্যালিডেশন স্কিমা

**মালিকানার ক্ষেত্র:**
- `next-client/src/modules/*/services/` — API সার্ভিস ফাংশন
- `next-client/src/hooks/` — কাস্টম React হুক
- `next-client/src/lib/validations/` — Zod স্কিমা

**কাজের ক্ষেত্র:**
- Blog, Tickets, Reports, Settings, UI Shots, Checkout, Admin, Creator API services
- Custom Hooks: `useApi`, `usePagination`, `useDebounce`, `useInfiniteScroll`, `useMediaQuery`, `useClickOutside`
- Zod ফর্ম স্কিমা: auth, ticket, report, settings, blog, withdrawal, checkout

**নিয়ম:**
- `server/` স্পর্শ করবে না
- UI কম্পোনেন্ট ফাইল স্পর্শ করবে না
- `types/index.ts` স্পর্শ করবে না
- `stores/` স্পর্শ করবে না

---

### ১৫.৪ Codex — CTO (ডকুমেন্টেশন + DevOps + সিকিউরিটি)

**ভূমিকা:** প্রজেক্টকে প্রোডাকশন-রেডি ও প্রফেশনাল করা

**মালিকানার ক্ষেত্র:**
- `docs/` — সব টেকনিক্যাল ডকুমেন্টেশন
- `Dockerfile`, `docker-compose.yml`, `docker-compose.dev.yml`
- `.github/workflows/ci.yml`
- `scripts/migrations/`
- `README.md`, `CONTRIBUTING.md`, `DEPLOYMENT.md`
- `server/.env.example`, `next-client/.env.example`

**সম্পন্ন কাজ:**
1. ✅ API ডকুমেন্টেশন (`docs/api-reference.md`)
2. ✅ README + অনবোর্ডিং ডকস
3. ✅ ডেটাবেস ইন্ডেক্স অডিট (`docs/database-indexes.md`)
4. ✅ সিকিউরিটি অডিট (`docs/security-audit.md`)
5. ✅ আর্কিটেকচার + ডিপ্লয়মেন্ট ডকস
6. ✅ `.env.example` আপডেট + Docker রিভিউ
7. ✅ নতুন মডিউলের API ডকস আপডেট
8. ✅ সিকিউরিটি অডিট আপডেট
9. ✅ ডেটাবেস ইন্ডেক্স প্রয়োগ
10. ✅ Monitoring & Observability গাইড
11. ✅ Docker & CI/CD উন্নতি
12. ✅ Data Migration স্ক্রিপ্ট ও গাইড

**নিয়ম:**
- `server/src/modules/` স্পর্শ করবে না (শুধু ইন্ডেক্স যোগের অনুমতি ছিল)
- `next-client/src/modules/*/components/` স্পর্শ করবে না

---

## ১৬. ফাইল মালিকানা সারসংক্ষেপ

| ফাইল/ডিরেক্টরি | মালিক | অন্যরা কী করতে পারে |
|----------------|--------|---------------------|
| `server/src/modules/` | **Claude** | শুধু পড়তে পারে |
| `next-client/src/types/index.ts` | **Claude** | শুধু পড়তে পারে |
| `next-client/src/modules/*/components/` | **Kimi** | স্পর্শ করতে পারবে না |
| `next-client/src/app/` | **Kimi** | স্পর্শ করতে পারবে না |
| `next-client/src/modules/*/services/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/hooks/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/lib/validations/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/stores/` | **Kimi** | স্পর্শ করতে পারবে না |
| `next-client/src/design-system/` | **Kimi** | পরামর্শ ছাড়া স্পর্শ করবে না |
| `docs/` | **Codex** | শুধু Codex লিখবে |
| `scripts/migrations/` | **Codex** | শুধু Codex লিখবে |
| `Dockerfile`, `docker-compose*.yml` | **Codex** | শুধু Codex পরিবর্তন করবে |
| `.github/workflows/` | **Codex** | শুধু Codex পরিবর্তন করবে |
| `README.md`, `CONTRIBUTING.md` | **Codex** | Codex আপডেট করবে |

---

## ১৭. কন্ট্রিবিউশন গাইড

### ব্র্যাঞ্চ নামকরণ

```
feature/short-description   ← নতুন ফিচার
fix/bug-description         ← বাগ ঠিক
docs/what-was-documented    ← ডকুমেন্টেশন
refactor/what-was-refactored ← কোড রিফ্যাক্টর
test/what-was-tested        ← টেস্ট
```

### কমিট মেসেজ ফরম্যাট

```
feat(auth): add email verification flow
fix(checkout): handle stripe webhook retry
docs(api): add withdrawal endpoint docs
refactor(templates): simplify search query
test(orders): add refund integration test
```

### PR চেকলিস্ট

- [ ] ব্রাঞ্চ নেমিং কনভেনশন অনুসরণ করেছে
- [ ] কমিট মেসেজ ফরম্যাট ঠিক আছে
- [ ] প্রাসঙ্গিক ডকস আপডেট করা হয়েছে
- [ ] লোকাল টেস্ট পাস করে
- [ ] কোনো সিক্রেট/কী কমিট করা হয়নি
- [ ] UI পরিবর্তনের জন্য স্ক্রিনশট আছে
- [ ] API পরিবর্তন `docs/api-reference.md`-এ যোগ করা হয়েছে

---

## ১৮. বর্তমান অবস্থা ও পরবর্তী পদক্ষেপ

### ✅ সম্পন্ন কাজ

**ব্যাকএন্ড (Claude):**
- ✅ সব ২৭+ মডিউল তৈরি
- ✅ ইমেইল সার্ভিস (Resend)
- ✅ পাসওয়ার্ড রিসেট ফ্লো
- ✅ ইমেইল ভেরিফিকেশন
- ✅ Stripe Connect (Creator Payouts)
- ✅ রিভিউ ও রেটিং সিস্টেম
- ✅ নোটিফিকেশন সিস্টেম
- ✅ উইশলিস্ট
- ✅ ফলোয়ার সিস্টেম
- ✅ রিফান্ড সিস্টেম
- ✅ সাপোর্ট টিকেট
- ✅ কন্টেন্ট রিপোর্ট
- ✅ উইথড্রয়াল/পেআউট
- ✅ ব্লগ সিস্টেম
- ✅ UI শটস
- ✅ অ্যাডমিন ইউজার ম্যানেজমেন্ট
- ✅ অডিট লগ
- ✅ গ্লোবাল সার্চ ও অটোকমপ্লিট
- ✅ সিকিউরিটি ফিক্স (httpOnly cookie, token hashing, MIME validation, coupon race condition, CSRF)

**ফ্রন্টএন্ড UI (Kimi):**
- ✅ Phase 1-6 সম্পন্ন
- ✅ Phase 7 সম্পন্ন:
  - Mobile Responsive Fixes (NotificationBell dropdown সহ)
  - Global Search Results Page
  - Admin UI Shots Panel
  - Notification Type Mapping

**ফ্রন্টএন্ড ইনফ্রা (Copilot):**
- ✅ Phase 1-3 সম্পন্ন

**ডকুমেন্টেশন/DevOps (Codex):**
- ✅ Phase 1-2 সম্পন্ন
- ✅ Phase 3 সম্পন্ন:
  - `server/README.md` আপডেট
  - `next-client/README.md` তৈরি
  - Integration Test Expansion (৫৪টি টেস্ট পাস)
  - Environment Health Check Script (`scripts/health-check.js`)

### ✅ সম্প্রতি সম্পন্ন কাজ

| কাজ | দায়িত্ব | স্ট্যাটাস |
|-----|----------|----------|
| Mobile Responsive Fixes | Kimi | ✅ NotificationBell dropdown মোবাইলে ওভারফ্লো ঠিক করা |
| Global Search Results Page | Kimi | ✅ ইতোমধ্যে তৈরি (`app/(public)/search`) |
| Admin UI Shots Panel | Kimi | ✅ ইতোমধ্যে তৈরি (`ShotManagement.tsx`) |
| Notification Type Mapping | Kimi | ✅ সব ২০+ টাইপ ম্যাপড |
| `server/README.md` রিরাইট | Codex | ✅ আপডেটেড (৮০+ এন্ডপয়েন্ট) |
| `next-client/README.md` তৈরি | Codex | ✅ তৈরি |
| Integration Test Expansion | Codex | ✅ সম্প্রসারিত (৫৪টি টেস্ট পাস) |
| Environment Health Check Script | Codex | ✅ তৈরি (`scripts/health-check.js`) |
| TypeScript Build Errors | Shared | ✅ সমাধান করা হয়েছে |

### ⚠️ সম্ভাব্য ভবিষ্যৎ উন্নয়ন

- আরও মোবাইল UI পলিশ (TemplateManager, Dashboard tables)
- E2E টেস্ট রান ও ফিক্স
- Performance optimization
- Accessibility audit

### 🎯 MVP লঞ্চ স্ট্যাটাস

**প্রস্তুতি:** ~৯০-৯৫% সম্পন্ন

**লঞ্চের আগে যাচাই করতে হবে:**
- Stripe Connect লাইভ কি কনফিগার করা আছে কিনা
- Resend/Email সার্ভিস কাজ করছে কিনা
- প্রোডাকশন `.env.production` পূরণ করা হয়েছে কিনা
- Stripe Webhook সঠিকভাবে সেট আপ করা আছে কিনা
- Docker প্রোডাকশন স্ট্যাক লোকালি টেস্ট করা হয়েছে কিনা

---

## ১৯. দ্রুত তথ্য (Quick Reference)

### Backend API রেসপন্স ফরম্যাট

সব API একই ফরম্যাটে রেসপন্ড করে:

```json
{
  "success": true,
  "data": { ... }
}
```

এরর হলে:

```json
{
  "success": false,
  "error": "এরর বার্তা"
}
```

পেজিনেটেড ডেটা:

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "pages": 5
    }
  }
}
```

### গুরুত্বপূর্ণ কমান্ডসমূহ

```bash
# ডেভেলপমেন্ট
npm run dev                       # Docker dev stack
npm run dev:local                 # দুই সার্ভার লোকালি

# Backend
cd server && npm run dev          # API সার্ভার
cd server && npm run seed         # সিড ডেটা
cd server && npm test             # ইন্টিগ্রেশন টেস্ট

# Frontend
cd next-client && npm run dev     # Next.js dev
cd next-client && npm run build   # প্রোডাকশন বিল্ড
cd next-client && npm run lint    # লিন্ট
```

---

*এই ডকুমেন্টেশনটি Flowbites Marketplace প্রজেক্টের বর্তমান অবস্থার ওপর ভিত্তি করে তৈরি। বিস্তারিত API ডকুমেন্টেশনের জন্য `docs/api-reference.md` দেখুন।*
