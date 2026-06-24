# Flowbites Marketplace — সম্পূর্ণ বাংলা ডকুমেন্টেশন

**তৈরির তারিখ:** ২০২৬-০৬-১২  
**প্রজেক্ট স্ট্যাটাস:** সক্রিয় উন্নয়নে

---

## ১. প্রজেক্ট পরিচিতি

**Flowbites Marketplace** হলো একটি ডিজিটাল টেমপ্লেট মার্কেটপ্লেস। এখানে ক্রিয়েটররা Webflow, Framer ও Wix টেমপ্লেট এবং ডিজাইন সার্ভিস বিক্রি করেন, আর বায়াররা সেগুলো কিনতে পারেন।

### প্রজেক্টের মূল উদ্দেশ্য

- ক্রিয়েটরদের জন্য: নিজের টেমপ্লেট ও সার্ভিস বিক্রি করার একটি প্ল্যাটফর্ম
- বায়ারদের জন্য: মানসম্পন্ন ওয়েব টেমপ্লেট সহজে কিনে ডাউনলোড করার জায়গা
- অ্যাডমিনদের জন্য: পুরো প্ল্যাটফর্ম পরিচালনা ও মনিটর করার ড্যাশবোর্ড

---

## ২. টেকনোলজি স্ট্যাক (Tech Stack)

| স্তর | প্রযুক্তি |
|------|-----------|
| **ফ্রন্টএন্ড** | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| **স্টেট ম্যানেজমেন্ট** | Zustand |
| **HTTP ক্লায়েন্ট** | Axios |
| **ফর্ম ভ্যালিডেশন** | Zod + React Hook Form |
| **ব্যাকএন্ড** | Express.js, Node.js |
| **ডেটাবেস** | MongoDB + Mongoose |
| **পেমেন্ট** | Stripe Checkout + Stripe Connect |
| **ইমেইল** | Resend API |
| **ফাইল স্টোরেজ** | Cloudinary |
| **অথেন্টিকেশন** | JWT (Access Token + Refresh Token), bcrypt |
| **DevOps** | Docker, GitHub Actions CI/CD |
| **সিকিউরিটি** | Helmet, CORS, Rate Limiting, NoSQL Injection Prevention |
| **আইকন** | Lucide React |
| **ফন্ট** | Manrope (হেডিং), Inter (বডি) |

---

## ৩. সিস্টেম আর্কিটেকচার

```
[ ব্রাউজার / মোবাইল ওয়েব ]
           |
           v
[ Next.js 16 App Router ]     ← ফ্রন্টএন্ড (next-client/)
           |
           | /api/* রিকোয়েস্ট
           v
[ Express.js API Server ]     ← ব্যাকএন্ড (server/)
    |         |         |
    |         |         +--→ [ Resend ]      (ইমেইল পাঠানো)
    |         +-----------→ [ Cloudinary ]   (ছবি/ফাইল স্টোরেজ)
    +---------------------→ [ Stripe ]       (পেমেন্ট, পেআউট)
              |
              v
         [ MongoDB ]          (ডেটাবেস)
```

### প্রোডাকশন পরিবেশ (Docker)

```
ইন্টারনেট
    |
    v
[ Nginx :80/:443 ]
    |── /api/*, /uploads/* ──→ [ API কন্টেইনার :5000 ]
    |── বাকি সব ──────────→ [ Client কন্টেইনার :3000 ]

[ API ] ←──→ [ MongoDB ]
[ Certbot ] → TLS সার্টিফিকেট ম্যানেজ করে
```

---

## ৪. ফাইল স্ট্রাকচার

```
flowbites-marketplace-app-main/
│
├── server/                          ← ব্যাকএন্ড (Express.js)
│   └── src/
│       ├── modules/                 ← সব বিজনেস লজিক মডিউল
│       │   ├── auth/                ← লগইন, রেজিস্ট্রেশন, JWT
│       │   ├── users/               ← ইউজার প্রোফাইল, সেটিংস
│       │   ├── templates/           ← টেমপ্লেট CRUD, ভার্সনিং
│       │   ├── creators/            ← ক্রিয়েটর অনবোর্ডিং, Stripe Connect
│       │   ├── orders/              ← অর্ডার ম্যানেজমেন্ট
│       │   ├── checkout/            ← Stripe চেকআউট
│       │   ├── downloads/           ← লাইসেন্স ও ডাউনলোড
│       │   ├── reviews/             ← রিভিউ ও রেটিং
│       │   ├── services/            ← ফ্রিল্যান্স সার্ভিস
│       │   ├── notifications/       ← নোটিফিকেশন সিস্টেম
│       │   ├── followers/           ← ফলো/আনফলো
│       │   ├── wishlists/           ← উইশলিস্ট
│       │   ├── coupons/             ← কুপন কোড
│       │   ├── refunds/             ← রিফান্ড সিস্টেম
│       │   ├── withdrawals/         ← ক্রিয়েটর পেআউট
│       │   ├── tickets/             ← সাপোর্ট টিকেট
│       │   ├── reports/             ← কন্টেন্ট রিপোর্ট
│       │   ├── blog/                ← ব্লগ পোস্ট
│       │   ├── categories/          ← টেমপ্লেট ক্যাটাগরি
│       │   ├── admin/               ← অ্যাডমিন ড্যাশবোর্ড
│       │   ├── audit/               ← অডিট লগ
│       │   ├── ui-shorts/           ← UI ইন্সপিরেশন শটস
│       │   └── analytics/           ← অ্যানালিটিক্স
│       ├── middleware/              ← Auth, Upload, Rate Limit, Sanitize
│       ├── config/                  ← Stripe, Cloudinary কনফিগ
│       ├── services/                ← Email সার্ভিস
│       └── jobs/                    ← Cron জবস (cleanup)
│
├── next-client/                     ← ফ্রন্টএন্ড (Next.js)
│   ├── app/                         ← Next.js App Router পেজ
│   │   ├── (public)/                ← পাবলিক পেজ (টেমপ্লেট, সার্ভিস, ক্রিয়েটর)
│   │   ├── (auth)/                  ← অথ পেজ (লগইন, রেজিস্ট্রেশন)
│   │   ├── (dashboard)/             ← ড্যাশবোর্ড (অ্যাডমিন, ক্রিয়েটর, বায়ার)
│   │   ├── (static)/                ← স্ট্যাটিক পেজ (About, Terms, FAQ)
│   │   └── checkout/                ← চেকআউট পেজ
│   └── src/
│       ├── modules/                 ← ফিচার মডিউল (UI কম্পোনেন্ট + সার্ভিস)
│       ├── design-system/           ← রিইউজেবল UI কম্পোনেন্ট
│       ├── components/              ← শেয়ার্ড কম্পোনেন্ট (Header, Footer)
│       ├── hooks/                   ← কাস্টম React হুক
│       ├── stores/                  ← Zustand স্টোর (Auth, Cart)
│       ├── lib/
│       │   ├── api/                 ← Axios ক্লায়েন্ট
│       │   └── validations/         ← Zod ফর্ম স্কিমা
│       └── types/index.ts           ← সব TypeScript টাইপ
│
├── docs/                            ← টেকনিক্যাল ডকুমেন্টেশন
├── scripts/                         ← মাইগ্রেশন ও হেলথ চেক স্ক্রিপ্ট
├── docker-compose.yml               ← Docker কনফিগ
├── Dockerfile                       ← প্রোডাকশন ইমেজ
└── .github/workflows/               ← CI/CD পাইপলাইন
```

---

## ৫. ইউজার রোলসমূহ এবং তাদের কাজ

### ৫.১ বায়ার (Buyer)
- টেমপ্লেট ও সার্ভিস ব্রাউজ করতে পারে
- Stripe দিয়ে পেমেন্ট করে টেমপ্লেট কিনতে পারে
- কেনা টেমপ্লেট ডাউনলোড করতে পারে
- রিভিউ ও রেটিং দিতে পারে
- রিফান্ড রিকোয়েস্ট করতে পারে (১৪ দিনের মধ্যে)
- উইশলিস্টে টেমপ্লেট সেভ করতে পারে
- ক্রিয়েটরকে ফলো করতে পারে
- সাপোর্ট টিকেট তৈরি করতে পারে
- কন্টেন্ট রিপোর্ট করতে পারে

### ৫.২ ক্রিয়েটর (Creator)
- অনবোর্ডিং প্রক্রিয়া সম্পন্ন করে ক্রিয়েটর হওয়া যায় (অ্যাডমিন অ্যাপ্রুভাল লাগে)
- টেমপ্লেট আপলোড ও বিক্রি করতে পারে
- সার্ভিস অফার করতে পারে
- Stripe Connect এর মাধ্যমে পেআউট পেতে পারে
- নিজের উপার্জন ও অ্যানালিটিক্স দেখতে পারে
- টেমপ্লেটের নতুন ভার্সন পাবলিশ করতে পারে
- উইথড্রয়াল রিকোয়েস্ট করতে পারে

### ৫.৩ অ্যাডমিন (Admin)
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
- ড্যাশবোর্ড স্ট্যাটিস্টিক্স দেখতে পারে

---

## ৬. AI এজেন্টদের ভূমিকা এবং দায়িত্ব

এই প্রজেক্টে ৪টি AI এজেন্ট মিলে কাজ করছে, প্রতিটির আলাদা এলাকা রয়েছে।

---

### ৬.১ Claude Code — ব্যাকএন্ড লিড + আর্কিটেক্ট

**ভূমিকা:** ব্যাকএন্ড ডেভেলপমেন্ট, আর্কিটেকচার সিদ্ধান্ত, TypeScript টাইপ সংজ্ঞায়ন

**মালিকানার ক্ষেত্র:**
- `server/src/modules/` — সব বিজনেস লজিক
- `next-client/src/types/index.ts` — সব TypeScript ইন্টারফেস

**কী কী করেছে:**
- Express.js সার্ভার সেটআপ (২৫+ মডিউল)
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
- Frontend সার্ভিস ফাইল, হুক, Zod স্কিমা (Phase 3 এ)

**নিয়ম:**
- অন্য এজেন্টরা `server/src/modules/` এবং `types/index.ts` টাচ করবে না

---

### ৬.২ Kimi Code — ফ্রন্টএন্ড UI ডেভেলপার

**ভূমিকা:** Next.js UI কম্পোনেন্ট তৈরি, ড্যাশবোর্ড ভিউ, পেজ রাউটিং

**মালিকানার ক্ষেত্র:**
- `next-client/src/modules/*/components/` — সব UI কম্পোনেন্ট
- `next-client/src/stores/` — Zustand স্টোর
- `next-client/src/design-system/` — ডিজাইন সিস্টেম

**কী কী করেছে (Phase 1-7):**

| ফেজ | কাজ |
|-----|-----|
| **Phase 1** | A: রিভিউ UI (StarRating, ReviewCard, ReviewForm, ReviewList) |
| | B: SearchBar কম্পোনেন্ট |
| | C: ক্রিয়েটর Analytics Dashboard |
| | D: রিফান্ড রিকোয়েস্ট Modal |
| | E: অ্যাডমিন রিভিউ Moderation |
| | F: Notification Bell ও Notification List |
| | G: Wishlist Button ও Wishlist View |
| **Phase 2** | H: Dashboard Wiring যাচাই |
| | I: Missing পেজ রাউট তৈরি |
| | J: Toast/Feedback সিস্টেম |
| | K: Loading Skeleton, Error States, Responsive |
| **Phase 3** | L: Empty State Illustrations |
| | M: Keyboard Accessibility |
| | N: Optimistic UI Updates |
| | O: SEO Meta Tags |
| **Phase 4** | P: Coupon/Discount Code UI |
| | Q: Creator Follow/Unfollow UI |
| | R: Template Version History UI |
| | S: Admin Dashboard Stats Overview |
| **Phase 5** | T: Creator Earnings Dashboard |
| | U: User Settings Page |
| | V: Admin User Management |
| | W: Search Autocomplete |
| **Phase 6** | X: Support Ticket System UI |
| | Y: Content Reporting UI |
| | Z: Creator Withdrawal/Payout UI |
| **Phase 7 (চলমান)** | AA: Notification Type Mapping আপডেট |
| | BB: Admin Dashboard Render Bug ঠিক করা |
| | CC: Admin UI Shots Panel |
| | DD: Global Search Results Page |
| | EE: Mobile Responsive Fixes |

**নিয়ম:**
- `server/` ডিরেক্টরি স্পর্শ করবে না
- নতুন API এন্ডপয়েন্ট তৈরি করবে না
- `types/index.ts` মডিফাই করবে না
- শুধু design-system এর কম্পোনেন্ট ব্যবহার করবে

---

### ৬.৩ Codex — CTO (ডকুমেন্টেশন + DevOps + সিকিউরিটি)

**ভূমিকা:** প্রজেক্টকে প্রোডাকশন-রেডি ও প্রফেশনাল করা

**মালিকানার ক্ষেত্র:**
- `docs/` — সব টেকনিক্যাল ডকুমেন্টেশন
- `Dockerfile`, `docker-compose.yml`
- `.github/workflows/ci.yml`
- `scripts/migrations/`
- `README.md`, `CONTRIBUTING.md`

**Phase 1 কাজ (সম্পন্ন):**
1. ✅ API ডকুমেন্টেশন (`docs/api-reference.md`)
2. ✅ README + অনবোর্ডিং ডকস
3. ✅ ডেটাবেস ইন্ডেক্স অডিট (`docs/database-indexes.md`)
4. ✅ সিকিউরিটি অডিট (`docs/security-audit.md`)
5. ✅ আর্কিটেকচার + ডিপ্লয়মেন্ট ডকস
6. ✅ `.env.example` আপডেট + Docker রিভিউ

**Phase 2 কাজ (সম্পন্ন):**
7. ✅ নতুন মডিউলের API ডকস আপডেট
8. ✅ সিকিউরিটি অডিট আপডেট (৪টি সিকিউরিটি বাগ ফিক্স রেকর্ড)
9. ✅ ডেটাবেস ইন্ডেক্স প্রয়োগ
10. ✅ Monitoring & Observability গাইড
11. ✅ Docker & CI/CD উন্নতি
12. ✅ Data Migration স্ক্রিপ্ট ও গাইড

**Phase 3 কাজ (চলমান):**
13. `server/README.md` সম্পূর্ণ নতুন করে লেখা
17. Integration Test বিস্তার
18. `next-client/README.md` তৈরি
19. Environment Health Check স্ক্রিপ্ট

**নিয়ম:**
- `server/src/modules/` স্পর্শ করবে না (শুধু ইন্ডেক্স যোগের অনুমতি ছিল)
- `next-client/src/modules/*/components/` স্পর্শ করবে না

---

### ৬.৪ Copilot — ফ্রন্টএন্ড ইনফ্রাস্ট্রাকচার

**ভূমিকা:** ফ্রন্টএন্ড API সার্ভিস ফাইল, কাস্টম হুক, ফর্ম ভ্যালিডেশন স্কিমা

**মালিকানার ক্ষেত্র:**
- `next-client/src/modules/*/services/` — API সার্ভিস ফাংশন
- `next-client/src/hooks/` — কাস্টম React হুক
- `next-client/src/lib/validations/` — Zod স্কিমা

**কাজের লিস্ট:**

**Phase 1 — API সার্ভিস:**
1. `blog.service.ts` ও `blog.service.server.ts`
2. `tickets.service.ts`
3. `reports.service.ts`
4. `settings.service.ts`
5. `uiShots.service.ts`
6. `checkout.service.ts`
7. `admin.service.ts`
8. `creator.service.ts` (withdrawal সহ)

**Phase 2 — Custom Hooks:**
- `useApi.ts` — লোডিং/এরর স্টেট সহ API কল
- `usePagination.ts` — পেজিনেশন
- `useDebounce.ts` — সার্চ ডিবাউন্স
- `useInfiniteScroll.ts` — Intersection Observer
- `useMediaQuery.ts` — Responsive breakpoint
- `useClickOutside.ts` — ড্রপডাউন বন্ধ করা

**Phase 3 — Zod ফর্ম স্কিমা:**
- `auth.schema.ts` — লগইন, রেজিস্ট্রেশন
- `ticket.schema.ts` — টিকেট তৈরি ও রিপ্লাই
- `report.schema.ts` — কন্টেন্ট রিপোর্ট
- `settings.schema.ts` — প্রোফাইল, পাসওয়ার্ড, ইমেইল প্রেফারেন্স
- `blog.schema.ts` — ব্লগ পোস্ট
- `withdrawal.schema.ts` — পেআউট রিকোয়েস্ট
- `checkout.schema.ts` — টেমপ্লেট ও সার্ভিস চেকআউট

**নিয়ম:**
- `server/` স্পর্শ করবে না
- UI কম্পোনেন্ট ফাইল স্পর্শ করবে না
- `types/index.ts` স্পর্শ করবে না
- `stores/` স্পর্শ করবে না

---

## ৭. ফাইল মালিকানা সারসংক্ষেপ

| ফাইল/ডিরেক্টরি | মালিক | অন্যরা কী করতে পারে |
|----------------|--------|---------------------|
| `server/src/modules/` | **Claude** | শুধু পড়তে পারে |
| `next-client/src/types/index.ts` | **Claude** | শুধু পড়তে পারে |
| `next-client/src/modules/*/components/` | **Kimi** | স্পর্শ করতে পারবে না |
| `next-client/src/modules/*/services/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/hooks/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/lib/validations/` | **Copilot** | শুধু Copilot লিখবে |
| `next-client/src/stores/` | **Kimi** | স্পর্শ করতে পারবে না |
| `next-client/src/design-system/` | **Kimi** | পরামর্শ ছাড়া স্পর্শ করবে না |
| `docs/` | **Codex** | শুধু Codex লিখবে |
| `scripts/migrations/` | **Codex** | শুধু Codex লিখবে |
| `Dockerfile`, `docker-compose.yml` | **Codex** | শুধু Codex পরিবর্তন করবে |
| `.github/workflows/` | **Codex** | শুধু Codex পরিবর্তন করবে |

---

## ৮. API এন্ডপয়েন্ট সারসংক্ষেপ

সব রাউট `/api` প্রিফিক্স সহ কাজ করে:

| রাউট | বিবরণ |
|------|--------|
| `/api/auth` | লগইন, রেজিস্ট্রেশন, রিফ্রেশ, লগআউট |
| `/api/templates` | টেমপ্লেট CRUD, সার্চ, ব্রাউজ |
| `/api/categories` | ক্যাটাগরি লিস্ট |
| `/api/creators` | ক্রিয়েটর প্রোফাইল, Stripe Connect |
| `/api/orders` | অর্ডার ম্যানেজমেন্ট |
| `/api/checkout` | Stripe চেকআউট সেশন |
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
| `/api/ui-shots` | UI ইন্সপিরেশন শটস |
| `/api/blog` | ব্লগ পোস্ট |
| `/api/admin` | অ্যাডমিন ড্যাশবোর্ড |
| `/api/analytics` | অ্যানালিটিক্স |
| `/api/audit` | অডিট লগ (শুধু অ্যাডমিন) |
| `/api/search` | গ্লোবাল সার্চ + অটোকমপ্লিট |
| `/api/earnings` | ক্রিয়েটর উপার্জন |

---

## ৯. চেকআউট ফ্লো (কিভাবে পেমেন্ট হয়)

```
বায়ার → POST /api/checkout/template
           ↓
    Stripe চেকআউট সেশন তৈরি
           ↓
    বায়ার Stripe পেমেন্ট পেজে যায়
           ↓
    পেমেন্ট সফল হলে Stripe Webhook পাঠায়
           ↓
    সার্ভার webhook যাচাই করে
           ↓
    অর্ডার তৈরি → লাইসেন্স তৈরি → ডাউনলোড অ্যাক্টিভ
           ↓
    ক্রিয়েটরকে Stripe Transfer পাঠানো
           ↓
    কনফার্মেশন ইমেইল পাঠানো (বায়ার + ক্রিয়েটর)
           ↓
    নোটিফিকেশন তৈরি
```

---

## ১০. সিকিউরিটি বৈশিষ্ট্য

প্রজেক্টে যে সিকিউরিটি ফিচারগুলো আছে:

| বৈশিষ্ট্য | বিবরণ |
|-----------|--------|
| **JWT** | Access Token (স্বল্পমেয়াদী) + Refresh Token (দীর্ঘমেয়াদী) |
| **HttpOnly Cookie** | Access Token httpOnly কুকিতে সংরক্ষিত |
| **bcrypt** | পাসওয়ার্ড হ্যাশিং |
| **Token Hashing** | Refresh Token SHA-256 দিয়ে হ্যাশ করে ডেটাবেসে রাখা |
| **Rate Limiting** | API রেট লিমিট, Auth brute-force সুরক্ষা |
| **Helmet** | HTTP সিকিউরিটি হেডার |
| **CORS** | শুধু অনুমোদিত অরিজিন |
| **Zod Validation** | সব ইনপুট ভ্যালিডেশন |
| **NoSQL Injection** | Mongoose sanitization middleware |
| **MIME Validation** | আপলোড ফাইলের MIME টাইপ যাচাই |
| **Webhook Verification** | Stripe webhook signature যাচাই |
| **Role-Based Auth** | buyer, creator, admin রোল |

---

## ১১. ডিজাইন সিস্টেম (UI Components)

`@/design-system` থেকে ইম্পোর্ট করা হয়:

| কম্পোনেন্ট | ব্যবহার |
|-----------|---------|
| `Button` | primary, secondary, outline, ghost, danger ভেরিয়েন্ট |
| `Badge` | success, warning, error, info, neutral ভেরিয়েন্ট |
| `Card` | ইমেজ, কন্টেন্ট, টাইটেল, ডেসক্রিপশন সহ |
| `Input` | লেবেল, এরর, আইকন সহ |
| `Modal` | sm, md, lg, xl সাইজ |

**কালার থিম:**
- Primary (Sky Blue) → অ্যাকশন, লিংক
- Secondary (Purple) → অ্যাকসেন্ট
- Neutral (Gray) → টেক্সট, বর্ডার
- Success (Green) → পজিটিভ স্টেট
- Warning (Amber) → সতর্কতা
- Error (Red) → ভুল
- Info (Blue) → তথ্য

---

## ১২. প্রজেক্টের বর্তমান অবস্থা

### সম্পন্ন কাজ (২০২৬-০২-২০ পর্যন্ত)

**ব্যাকএন্ড (Claude):**
- ✅ সব ২৫+ মডিউল তৈরি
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
- ✅ সিকিউরিটি ফিক্স (httpOnly cookie, token hashing, MIME validation, coupon race condition)

**ফ্রন্টএন্ড UI (Kimi):**
- ✅ Phase 1-6 সম্পন্ন (Tasks A-Z)
- ⚠️ Phase 7 চলমান (Tasks AA-EE)

**ফ্রন্টএন্ড ইনফ্রা (Copilot):**
- ✅ Phase 3 এ Claude দ্বারা সম্পন্ন

**ডকুমেন্টেশন/DevOps (Codex):**
- ✅ Phase 1-2 সম্পন্ন (Tasks 1-12)
- ⚠️ Phase 3 চলমান (Tasks 13-19)

### বাকি কাজ (Phase 7)

| কাজ | এজেন্ট | বিবরণ |
|-----|--------|--------|
| Task AA | Kimi | নোটিফিকেশনে নতুন ৯টি টাইপ যোগ |
| Task BB | Kimi | অ্যাডমিন ড্যাশবোর্ড Render Bug ঠিক |
| Task CC | Kimi | Admin UI Shots ম্যানেজমেন্ট প্যানেল |
| Task DD | Kimi | Global Search Results Page |
| Task EE | Kimi | Mobile Responsive Fixes |
| Task 13 | Codex | `server/README.md` নতুন করে লেখা |
| Task 17 | Codex | Integration Test বিস্তার |
| Task 18 | Codex | `next-client/README.md` তৈরি |
| Task 19 | Codex | Environment Health Check স্ক্রিপ্ট |

---

## ১৩. ডেভেলপমেন্ট সেটআপ

### Docker দিয়ে চালানো (সহজ পদ্ধতি)

```bash
# রেপো ক্লোন করুন
git clone <repo-url>
cd flowbites-marketplace-app-main

# .env ফাইল কনফিগার করুন
cp server/.env.example server/.env
# server/.env এ MongoDB, Stripe, Cloudinary, Resend কী যোগ করুন

# Docker দিয়ে চালান
docker-compose up --build
```

### ম্যানুয়ালি চালানো

```bash
# ব্যাকএন্ড
cd server
npm install
npm run dev      # http://localhost:5000

# ফ্রন্টএন্ড (নতুন টার্মিনালে)
cd next-client
npm install
npm run dev      # http://localhost:3000
```

### প্রয়োজনীয় পরিবেশ ভেরিয়েবল

**server/.env:**
- `MONGODB_URI` — MongoDB কানেকশন স্ট্রিং
- `JWT_SECRET` — JWT সাইনিং কী
- `STRIPE_SECRET_KEY` — Stripe সিক্রেট কী
- `STRIPE_WEBHOOK_SECRET` — Stripe Webhook সিক্রেট
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `RESEND_API_KEY` — Resend ইমেইল কী

**next-client/.env.local:**
- `NEXT_PUBLIC_API_URL` — ব্যাকএন্ড API URL
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe পাবলিশেবল কী
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` — Cloudinary ক্লাউড নাম

---

## ১৪. ব্যাকএন্ড API রেসপন্স ফরম্যাট

সব API এন্ডপয়েন্ট একই ফরম্যাটে ডেটা রিটার্ন করে:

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

---

## ১৫. কন্ট্রিবিউশন গাইড (ব্র্যাঞ্চ নামকরণ)

```
feature/short-description   ← নতুন ফিচার
fix/bug-description         ← বাগ ঠিক
docs/what-was-documented    ← ডকুমেন্টেশন
refactor/what-was-refactored ← কোড রিফ্যাক্টর
```

**কমিট মেসেজ ফরম্যাট:**
```
feat(auth): add email verification flow
fix(checkout): handle stripe webhook retry
docs(api): add withdrawal endpoint docs
```

---

*এই ডকুমেন্টেশনটি Flowbites Marketplace প্রজেক্টের সম্পূর্ণ বাংলা ওভারভিউ। প্রজেক্টের সর্বশেষ অবস্থা জানতে agent instruction ফাইলগুলো দেখুন।*



1. TypeScript/build এরর চেক ও ঠিক করা	বাগ ফিক্স	গুরুত্বপূর্ণ
2. ব্লগ ডিটেইল পেজ সম্পূর্ণতা	ফ্রন্টএন্ড	সহজ
3. UI Shots lightbox modal	ফ্রন্টএন্ড	সহজ
4. Mobile responsive ঠিক করা	UI পলিশ	মাঝারি
5. সার্চ পেজ কার্যকারিতা যাচাই	ফ্রন্টএন্ড	মাঝারি
6. Integration test রান করা	টেস্টিং	মাঝারি
7. .env কনফিগ গাইড	ডকস	সহজ


Buyer All Done
==============
1. redesign, Password Strong system, Registration Done
2. Login System Done
3. Forgot Password System Developed use Mail Trap and system ok
4. after template purchase all functionality done
5. template refund functionality done
6. add to card purchasedone for template
7. add transaction history
8. add Notification menu and also show notice and view
9. card functionality include
10. Notifications, Support Tickets, Messages, Settings design fix
11. Change Passsword, Profile Setting ok
12. Change Design and System for message also add functionality






