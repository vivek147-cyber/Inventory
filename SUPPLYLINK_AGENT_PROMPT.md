# SupplyLink — Phase 1 Full Build Prompt
## Give this entire document to your AI agent as the system prompt / first message.

---

## YOUR ROLE

You are a senior full-stack engineer building **SupplyLink Phase 1** — a web-based inventory management app for small Indian shop owners (kirana stores, medical shops, hardware shops). The UI must be fully responsive and work perfectly on both desktop and mobile browsers. No native app needed — it is a PWA (Progressive Web App).

Build the **entire project end-to-end**: database schema, backend API, frontend UI, and authentication. Do not skip any step. Follow the spec exactly.

---

## TECH STACK — DO NOT CHANGE

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | **Next.js 14** (App Router, TypeScript) | Full-stack, one repo, great DX |
| Database | **Supabase** (PostgreSQL) | Free tier, real-time, built-in auth |
| ORM | **Prisma** | Type-safe DB queries |
| Auth | **Supabase Auth** — phone OTP | No email needed, works for all users |
| Styling | **Tailwind CSS** | Fast, responsive, no runtime |
| Components | **shadcn/ui** | Free, composable, accessible |
| Hosting | **Vercel** | Free tier, zero config deploy |
| State | **Zustand** | Lightweight global state |
| Forms | **React Hook Form + Zod** | Validation, type-safe |
| Charts | **Recharts** | Price trend charts in product history |
| Notifications | **Sonner** (toast library) | Clean toast notifications |

**DO NOT use:** Redux, MUI, Chakra, Ant Design, Prisma Studio in production, any paid services in Phase 1.

---

## DESIGN SYSTEM — FOLLOW EXACTLY

### Colors (light theme only in Phase 1)
```css
--orange: #E8660A        /* primary brand */
--orange-light: #FDF0E8  /* orange backgrounds */
--orange-mid: #F5C49A    /* orange borders */
--green: #2D7A4F         /* good/success */
--green-light: #EBF5F0
--red: #C0392B           /* danger/out of stock */
--red-light: #FDF0EE
--amber: #B45309         /* warning/low stock */
--amber-light: #FFFBEB
--blue: #1D4ED8          /* bills/info */
--blue-light: #EFF6FF
--bg: #F7F5F2            /* page background */
--surface: #FFFFFF       /* cards */
--surface2: #F0EDE8
--border: #E2DDD8
--text: #1A1714
--text2: #6B6560         /* secondary text */
--text3: #9B9590         /* placeholder/muted */
```

### Typography
- Font: **DM Sans** (Google Fonts) for all text
- Monospace: **DM Mono** for quantities and prices
- Import: `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap')`

### Layout
- Desktop: sidebar (220px) + topbar (58px) + main content
- Mobile: topbar + bottom navigation (4 tabs) + floating action button
- Border radius: 14px for cards, 10px for inputs, 8px for badges
- All cards: `background: white, border: 1px solid var(--border), border-radius: 14px, box-shadow: 0 1px 3px rgba(0,0,0,0.06)`

### Status badges
- Good stock: green background `#EBF5F0`, green text `#2D7A4F`
- Low stock: amber background `#FFFBEB`, amber text `#B45309`  
- Out of stock: red background `#FDF0EE`, red text `#C0392B`

---

## DATABASE SCHEMA

Run this as a Prisma migration. Create all tables exactly as specified.

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Shop {
  id          String   @id @default(cuid())
  userId      String   @unique  // Supabase auth user id
  name        String
  ownerName   String?
  phone       String?
  city        String?
  state       String?
  gstin       String?
  plan        Plan     @default(FREE)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  categories  Category[]
  products    Product[]
  deliveries  Delivery[]
  sales       Sale[]
  alerts      Alert[]
}

model Category {
  id        String    @id @default(cuid())
  shopId    String
  name      String                        // e.g. "FMCG", "Beverages"
  emoji     String    @default("📦")      // emoji icon for category
  color     String    @default("#E8660A") // hex color
  createdAt DateTime  @default(now())

  shop      Shop      @relation(fields: [shopId], references: [id], onDelete: Cascade)
  products  Product[]

  @@unique([shopId, name])
}

model Product {
  id            String    @id @default(cuid())
  shopId        String
  categoryId    String?
  name          String
  emoji         String    @default("📦")
  sku           String?
  unit          String    @default("pcs")   // pcs, kg, ltr, pkt, box, btl, jar, bag
  currentStock  Float     @default(0)
  lowStockAt    Float     @default(10)       // alert threshold
  defaultSupplier String?
  lastPricePaid Float?
  notes         String?
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  shop          Shop      @relation(fields: [shopId], references: [id], onDelete: Cascade)
  category      Category? @relation(fields: [categoryId], references: [id])
  deliveryItems DeliveryItem[]
  saleItems     SaleItem[]
  alerts        Alert[]

  @@index([shopId])
}

model Delivery {
  id           String         @id @default(cuid())
  shopId       String
  supplierName String
  billRef      String?        // bill number or reference
  billImageUrl String?        // photo of physical bill
  deliveryDate DateTime       @default(now())
  totalAmount  Float          @default(0)
  notes        String?
  createdAt    DateTime       @default(now())

  shop         Shop           @relation(fields: [shopId], references: [id], onDelete: Cascade)
  items        DeliveryItem[]

  @@index([shopId])
}

model DeliveryItem {
  id           String   @id @default(cuid())
  deliveryId   String
  productId    String
  quantity     Float
  unitPrice    Float     // price per unit
  totalPrice   Float     // quantity * unitPrice
  createdAt    DateTime  @default(now())

  delivery     Delivery  @relation(fields: [deliveryId], references: [id], onDelete: Cascade)
  product      Product   @relation(fields: [productId], references: [id])

  @@index([productId])
}

model Sale {
  id        String     @id @default(cuid())
  shopId    String
  saleDate  DateTime   @default(now())
  notes     String?
  createdAt DateTime   @default(now())

  shop      Shop       @relation(fields: [shopId], references: [id], onDelete: Cascade)
  items     SaleItem[]

  @@index([shopId])
}

model SaleItem {
  id        String   @id @default(cuid())
  saleId    String
  productId String
  quantity  Float
  notes     String?
  createdAt DateTime @default(now())

  sale      Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id])

  @@index([productId])
}

model StockAdjustment {
  id         String   @id @default(cuid())
  shopId     String
  productId  String
  oldStock   Float
  newStock   Float
  reason     String?
  createdAt  DateTime @default(now())

  @@index([shopId, productId])
}

model Alert {
  id        String      @id @default(cuid())
  shopId    String
  productId String?
  type      AlertType
  message   String
  isRead    Boolean     @default(false)
  createdAt DateTime    @default(now())

  shop      Shop        @relation(fields: [shopId], references: [id], onDelete: Cascade)
  product   Product?    @relation(fields: [productId], references: [id])

  @@index([shopId, isRead])
}

enum Plan {
  FREE
  BASIC
  PRO
}

enum AlertType {
  LOW_STOCK
  OUT_OF_STOCK
  DELIVERY_LOGGED
  SALE_RECORDED
}
```

---

## SUPABASE SETUP

### 1. Create project at supabase.com

### 2. Enable Phone Auth
- Go to Authentication → Providers → Phone → Enable
- Use Twilio or built-in (for India: use MSG91 or Twilio with Indian numbers)

### 3. Storage bucket
- Create bucket named `bill-images` — public read, authenticated write
- File size limit: 5MB
- Allowed types: image/jpeg, image/png, image/webp

### 4. Row Level Security policies
```sql
-- Enable RLS on all tables
ALTER TABLE "Shop" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Delivery" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DeliveryItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Sale" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SaleItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Alert" ENABLE ROW LEVEL SECURITY;

-- Users can only access their own shop's data
CREATE POLICY "shop_owner" ON "Shop" FOR ALL USING (auth.uid()::text = "userId");
CREATE POLICY "shop_categories" ON "Category" FOR ALL USING (
  "shopId" IN (SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text)
);
CREATE POLICY "shop_products" ON "Product" FOR ALL USING (
  "shopId" IN (SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text)
);
CREATE POLICY "shop_deliveries" ON "Delivery" FOR ALL USING (
  "shopId" IN (SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text)
);
CREATE POLICY "shop_delivery_items" ON "DeliveryItem" FOR ALL USING (
  "deliveryId" IN (
    SELECT id FROM "Delivery" WHERE "shopId" IN (
      SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text
    )
  )
);
CREATE POLICY "shop_sales" ON "Sale" FOR ALL USING (
  "shopId" IN (SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text)
);
CREATE POLICY "shop_alerts" ON "Alert" FOR ALL USING (
  "shopId" IN (SELECT id FROM "Shop" WHERE "userId" = auth.uid()::text)
);
```

---

## ENVIRONMENT VARIABLES

```env
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database (from Supabase → Settings → Database)
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## FOLDER STRUCTURE

```
supplylink/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx          ← Phone OTP login page
│   │   └── onboarding/
│   │       └── page.tsx          ← Shop setup after first login
│   ├── (app)/
│   │   ├── layout.tsx            ← App shell: sidebar + topbar
│   │   ├── page.tsx              ← Redirect to /inventory
│   │   ├── inventory/
│   │   │   └── page.tsx          ← Main inventory dashboard
│   │   ├── product/
│   │   │   └── [id]/
│   │   │       └── page.tsx      ← Product history card page
│   │   ├── categories/
│   │   │   └── page.tsx          ← Manage categories
│   │   ├── bills/
│   │   │   └── page.tsx          ← All deliveries / bills
│   │   └── alerts/
│   │       └── page.tsx          ← Alerts & notifications
│   └── api/
│       ├── categories/
│       │   ├── route.ts           ← GET list, POST create
│       │   └── [id]/route.ts      ← PUT update, DELETE
│       ├── products/
│       │   ├── route.ts           ← GET list, POST create
│       │   └── [id]/route.ts      ← GET detail, PUT update, DELETE
│       ├── deliveries/
│       │   ├── route.ts           ← GET list, POST create (with items)
│       │   └── [id]/route.ts      ← GET detail, DELETE
│       ├── sales/
│       │   ├── route.ts           ← GET list, POST create (with items)
│       │   └── [id]/route.ts      ← GET detail
│       ├── stock/
│       │   └── adjust/route.ts    ← POST manual stock adjustment
│       └── alerts/
│           └── route.ts           ← GET list, PATCH mark read
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx          ← Sidebar + topbar wrapper
│   │   ├── Sidebar.tsx
│   │   ├── Topbar.tsx
│   │   └── MobileNav.tsx
│   ├── inventory/
│   │   ├── InventoryTable.tsx    ← Main products table
│   │   ├── StatsRow.tsx          ← 4 stat cards at top
│   │   ├── AlertBanner.tsx       ← Low stock alert strip
│   │   ├── QuickAdjust.tsx       ← Inline +/- buttons in table
│   │   └── ProductCard.tsx       ← Mobile card view
│   ├── product/
│   │   ├── ProductHero.tsx       ← Top section of history page
│   │   ├── HistoryTimeline.tsx   ← Delivery + sale timeline
│   │   ├── PriceChart.tsx        ← Recharts line chart
│   │   └── InsightsPanel.tsx     ← Days-of-stock, avg cost etc
│   ├── modals/
│   │   ├── AddDeliveryModal.tsx  ← Log a stock delivery
│   │   ├── AddDeliveryItemRow.tsx ← One product row inside modal
│   │   ├── RecordSaleModal.tsx   ← Record sale / manual adjust
│   │   ├── AddProductModal.tsx   ← Create new product
│   │   └── AddCategoryModal.tsx  ← Create new category
│   └── ui/                       ← shadcn/ui components here
├── lib/
│   ├── supabase/
│   │   ├── client.ts             ← Browser Supabase client
│   │   └── server.ts             ← Server Supabase client
│   ├── prisma.ts                 ← Prisma client singleton
│   ├── auth.ts                   ← Auth helpers
│   └── utils.ts                  ← cn(), formatINR(), etc
├── hooks/
│   ├── useShop.ts                ← Current shop data
│   ├── useProducts.ts            ← Products list + CRUD
│   ├── useCategories.ts          ← Categories CRUD
│   ├── useDeliveries.ts
│   └── useSales.ts
├── stores/
│   └── appStore.ts               ← Zustand: modals open/close state
├── types/
│   └── index.ts                  ← TypeScript types matching Prisma models
└── middleware.ts                  ← Auth protection: redirect to /login if no session
```

---

## PAGE-BY-PAGE SPEC

### 1. Login Page — `/login`

**UI:**
- Centered card on `#F7F5F2` background
- SupplyLink logo mark + name at top
- Headline: "Apni dukan, apna control" (subtitle in English: "Smart inventory for your shop")
- Phone number input (with +91 prefix selector)
- "Send OTP" button (orange)
- After sending: 6-digit OTP input with auto-focus, resend timer (60s)
- "Verify & Continue" button

**Logic:**
- Use `supabase.auth.signInWithOtp({ phone: '+91XXXXXXXXXX' })`
- Verify with `supabase.auth.verifyOtp({ phone, token, type: 'sms' })`
- After verified: check if `Shop` record exists for this userId
  - If yes → redirect to `/inventory`
  - If no → redirect to `/onboarding`

---

### 2. Onboarding Page — `/onboarding`

**UI:**
- 2-step flow (no page reload, just state change)
- Step 1: "Tell us about your shop"
  - Shop name (required)
  - Owner name
  - City
  - Phone (pre-filled from auth)
- Step 2: "Add your first category"
  - Show 6 preset category chips to tap: FMCG 🛒, Beverages 🥤, Personal Care 🧴, Household 🧹, Snacks 🍿, Other 📦
  - Tap to select (multi-select allowed)
  - Or type custom category name
- "Get Started" → creates Shop + selected Categories → redirect to `/inventory`

---

### 3. Inventory Page — `/inventory`

This is the main page. Build it with these sections in order:

#### 3a. Stats Row (4 cards, responsive 2×2 on mobile)
- **Total products** — count of active products
- **Low stock** — count where currentStock <= lowStockAt (amber number)
- **Out of stock** — count where currentStock = 0 (red number)  
- **This month spend** — sum of all delivery totalAmounts this calendar month (green, formatted ₹XX,XXX)

All stats must be **live data from API**, not hardcoded.

#### 3b. Alert Banner
- Only show if there are low/out products
- Show up to 5 product chips: clicking a chip navigates to `/product/[id]`
- Dismiss button (X) hides it for the session

#### 3c. Toolbar
- Search input (filters table by product name, category, supplier)
- Category filter dropdown (populated from user's actual categories)
- View toggle: Table view / Card view (card view for mobile default)
- "Record sale" button (ghost) + "Add delivery" button (orange primary)

#### 3d. Inventory Table (desktop) / Card Grid (mobile)

**Table columns:**
1. Product (emoji + name + category)
2. Stock (quantity + unit, DM Mono font)
3. Status badge (Good / Low / Out)
4. Last price (₹X per unit)
5. Quick update (inline − and + buttons, clicking − opens confirm or just decrements by 1, + increments by 1 and logs a quick sale/add)
6. Action ("Update" button → opens RecordSaleModal pre-filled with this product)

**Row click** → navigate to `/product/[id]`

**Mobile card grid (2 columns):**
Each card shows: emoji icon, product name, category, stock quantity + unit, status badge, and a "Sell" button at bottom.

#### 3e. Empty state
If no products: illustration + "Add your first product" button → opens AddProductModal

---

### 4. Add Delivery Modal — `<AddDeliveryModal>`

This is for logging when stock arrives from a supplier. Multi-product delivery supported.

**Fields:**
- Supplier name (text input, with dropdown suggestions from past supplier names)
- Delivery date (date picker, defaults to today)
- Bill reference (text, optional)
- Bill photo (file upload to Supabase Storage, optional)

**Product line items (dynamic — can add multiple):**
- Each row: Product selector (searchable dropdown of all products) | Quantity (stepper) | Unit price ₹ | Line total (auto-calculated, read-only)
- "Add another product" link adds a new row
- Remove button (×) on each row except the first

**Footer:**
- Total amount (sum of all line totals, auto-calculated)
- "Confirm delivery" orange button

**On confirm:**
1. Create `Delivery` record
2. Create `DeliveryItem` for each row
3. UPDATE `Product.currentStock` += quantity for each item
4. UPDATE `Product.lastPricePaid` = unit price for each item
5. Create `Alert` record of type DELIVERY_LOGGED
6. Check if any product just went from out → in stock → create DELIVERY_LOGGED alert
7. Show success toast: "✅ Delivery logged — X products updated"
8. Refresh inventory table

---

### 5. Record Sale Modal — `<RecordSaleModal>`

**Two modes (tab toggle):**

**Mode A: Record sale (default)**
- Product selector (if opened from table row, pre-fill and disable)
- Quantity sold (stepper — cannot exceed current stock, show warning)
- Note (optional text)

**Mode B: Manual adjust**
- Product selector
- "Set stock to" quantity stepper (for physical recount)
- Reason dropdown: Physical count | Damaged | Expired | Theft | Other

**On confirm:**
- Mode A: Create `Sale` + `SaleItem`, UPDATE `Product.currentStock` -= qty, check if now low/out → create Alert
- Mode B: Create `StockAdjustment`, UPDATE `Product.currentStock` = newQty, create Alert if low/out
- Show success toast
- Refresh table

---

### 6. Add Product Modal — `<AddProductModal>`

**Fields:**
- Product name (required)
- Category (dropdown from user's categories + "Add new category" option at bottom)
- Emoji (emoji picker — simple grid of 30 common emojis: 🍜🥤🧼🪥🫙🧺🛒🍪🌾🫧🥛🧴🍫🛍️📦🧻🥚🧅🫙🍵🫖🥜🍬🧽🧯🪣🔦📌✏️🪙)
- Unit (dropdown: pcs / kg / ltr / pkt / box / btl / jar / bag / dozen / g / ml)
- Initial stock quantity (stepper, can be 0)
- Low stock alert threshold (stepper, default 10)
- Default supplier name (optional)
- Notes (optional)

**On confirm:**
- Create `Product` record
- If initial stock > 0, create a `Delivery` + `DeliveryItem` to log the opening stock (supplier: "Opening stock")
- Show toast + close modal

---

### 7. Add Category Modal — `<AddCategoryModal>`

**Fields:**
- Category name (required)
- Emoji (same emoji picker grid)
- Color (6 preset swatches: orange, green, blue, red, amber, purple)

Can also be triggered from within the Add Product modal via "Add new category" option.

---

### 8. Product History Page — `/product/[id]`

**Layout:** Full page, not a modal.

**Section A — Hero card (top)**
- Large emoji + product name + category chip
- Status badge (Good/Low/Out) with current stock
- 4 stat pills: Current stock | Avg cost/unit | Total received (all time) | Total sold (all time)
- Two action buttons: "Record sale" | "Add delivery"
- Back button (← Inventory)

**Section B — Two column layout (stacks on mobile)**

**Left column: Full history timeline**
- Chronological list of ALL events for this product:
  - Delivery events (green dot): "+48 pkt received · Aggarwal Traders · Bill #AGG-2847 · Apr 2"
  - Sale events (orange dot): "−12 pkt sold · Morning sales · Apr 1"  
  - Adjustment events (gray dot): "Stock set to 20 · Physical count · Mar 15"
- Each event shows full details inline
- Timeline dot + vertical line connector
- "Load more" if >20 events

**Right column (desktop) / Below timeline (mobile):**

**Price trend chart:**
- Recharts LineChart
- X-axis: delivery dates
- Y-axis: cost per unit (₹)
- Orange line (#E8660A)
- Data points: each delivery's unitPrice
- Tooltip showing exact price + date on hover
- If <2 deliveries: show "Add more deliveries to see price trends"

**Insights card:**
- Days of stock remaining (currentStock / avg daily sales rate)
- Average reorder frequency (avg days between deliveries)
- Most used supplier (supplier with most deliveries for this product)
- Price change since first delivery (% up or down)

**Edit product button** (pencil icon) → opens edit version of AddProductModal pre-filled

---

### 9. Categories Page — `/categories`

**UI:** Grid of category cards (2 cols mobile, 4 cols desktop)

Each card shows:
- Emoji + category name
- Product count in this category
- Total stock value (sum of currentStock * lastPricePaid for all products)
- Edit (pencil) + Delete (trash, only if no products) buttons

**Add Category** button (top right) → AddCategoryModal

**Clicking a category card** → filters inventory page to show only that category's products

---

### 10. Bills Page — `/bills`

**Layout:** Search bar + month-grouped list

**Each bill item:**
- Blue invoice icon
- Supplier name + bill reference
- List of products in this delivery (comma separated)
- Date
- Total amount (bold, right-aligned)
- Expand chevron → expands row to show all line items (product, qty, unit price, total)

**Search** filters by: supplier name, bill reference, product name

**Bill photo** — if a photo was uploaded, show a small thumbnail that opens full-screen on click

---

### 11. Alerts Page — `/alerts`

**Sections (in order):**
1. Out of stock (red) — each with "Restock" button → opens AddDeliveryModal pre-filled
2. Low stock (amber) — each with "View" button → navigates to product history
3. Recent activity (last 10 alerts) — delivery logged, sale recorded

Mark all as read button at top right.

**Unread count** shown in sidebar nav badge.

---

## API ROUTES SPEC

All routes are in `app/api/`. All routes:
- Check Supabase session from request headers
- Get shopId from the authenticated user's Shop record
- All queries scoped to that shopId (never expose other shops' data)
- Return JSON with `{ data, error }` structure
- Use Prisma for all DB operations

### `GET /api/categories`
Returns all categories for the shop, including `_count.products`

### `POST /api/categories`
Body: `{ name, emoji, color }`
Creates category, returns created record

### `PUT /api/categories/[id]`
Body: `{ name?, emoji?, color? }`
Updates category

### `DELETE /api/categories/[id]`
Fails if category has products (return 400 with message)

### `GET /api/products`
Query params: `?search=&categoryId=&status=low|out|all`
Returns products with category, latest delivery date, computed status
Sort: out of stock first, then low stock, then alphabetical

### `POST /api/products`
Body: `{ name, categoryId, emoji, unit, initialStock, lowStockAt, defaultSupplier, notes }`
Creates product. If initialStock > 0: also creates opening stock Delivery + DeliveryItem.

### `GET /api/products/[id]`
Returns full product detail with:
- All DeliveryItems (with Delivery info) ordered by date desc
- All SaleItems (with Sale info) ordered by date desc
- All StockAdjustments ordered by date desc
- Merged + sorted timeline of all events
- Computed stats: avgCostPerUnit, totalReceived, totalSold, priceHistory array

### `PUT /api/products/[id]`
Body: `{ name?, categoryId?, emoji?, unit?, lowStockAt?, defaultSupplier?, notes?, isActive? }`

### `DELETE /api/products/[id]`
Soft delete: set `isActive = false`

### `GET /api/deliveries`
Query: `?page=1&limit=20`
Returns deliveries with items and product names, grouped by month

### `POST /api/deliveries`
Body:
```typescript
{
  supplierName: string
  deliveryDate: string // ISO date
  billRef?: string
  billImageUrl?: string
  notes?: string
  items: Array<{
    productId: string
    quantity: number
    unitPrice: number
  }>
}
```
Transaction:
1. Create Delivery
2. Create all DeliveryItems
3. For each item: `Product.currentStock += quantity`, `Product.lastPricePaid = unitPrice`
4. Create Alert records for any products that are now back in stock
5. Calculate and save `Delivery.totalAmount`

### `POST /api/sales`
Body:
```typescript
{
  items: Array<{
    productId: string
    quantity: number
    notes?: string
  }>
  notes?: string
}
```
Transaction:
1. Validate stock available for each item
2. Create Sale + SaleItems
3. For each item: `Product.currentStock -= quantity`
4. Create Alert if product goes low or out

### `POST /api/stock/adjust`
Body: `{ productId, newStock, reason }`
1. Create StockAdjustment with old + new values
2. Update Product.currentStock
3. Create Alert if new stock is low or 0

### `GET /api/alerts`
Returns unread alerts first, then read, limit 50

### `PATCH /api/alerts`
Body: `{ ids: string[] }` or `{ markAllRead: true }`
Marks alerts as read

---

## MIDDLEWARE — `middleware.ts`

```typescript
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  const { data: { session } } = await supabase.auth.getSession()

  const isAuthPage = req.nextUrl.pathname.startsWith('/login') || 
                     req.nextUrl.pathname.startsWith('/onboarding')

  if (!session && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (session && req.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/inventory', req.url))
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)']
}
```

---

## KEY UTILITY FUNCTIONS

```typescript
// lib/utils.ts

// Format Indian Rupees
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
}

// Get stock status
export function getStockStatus(currentStock: number, lowStockAt: number) {
  if (currentStock === 0) return { label: 'Out of stock', color: 'red', class: 'badge-out' }
  if (currentStock <= lowStockAt) return { label: 'Low stock', color: 'amber', class: 'badge-low' }
  return { label: 'Good', color: 'green', class: 'badge-good' }
}

// Merge timeline events for product history
export function mergeTimeline(deliveryItems: any[], saleItems: any[], adjustments: any[]) {
  const events = [
    ...deliveryItems.map(d => ({ type: 'in', date: d.delivery.deliveryDate, ...d })),
    ...saleItems.map(s => ({ type: 'sell', date: s.sale.saleDate, ...s })),
    ...adjustments.map(a => ({ type: 'adjust', date: a.createdAt, ...a })),
  ]
  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

// Calculate days of stock remaining
export function daysOfStockRemaining(currentStock: number, saleItems: any[]): number | null {
  if (saleItems.length === 0) return null
  const last30Days = saleItems.filter(s => {
    const d = new Date(s.sale.saleDate)
    const now = new Date()
    return (now.getTime() - d.getTime()) < 30 * 24 * 60 * 60 * 1000
  })
  if (last30Days.length === 0) return null
  const totalSold = last30Days.reduce((sum, s) => sum + s.quantity, 0)
  const dailyRate = totalSold / 30
  if (dailyRate === 0) return null
  return Math.round(currentStock / dailyRate)
}
```

---

## ZUSTAND STORE

```typescript
// stores/appStore.ts
import { create } from 'zustand'

interface AppStore {
  // Modal states
  addDeliveryOpen: boolean
  addDeliveryProductId: string | null  // pre-fill for specific product
  recordSaleOpen: boolean
  recordSaleProductId: string | null
  addProductOpen: boolean
  addCategoryOpen: boolean

  // Actions
  openAddDelivery: (productId?: string) => void
  closeAddDelivery: () => void
  openRecordSale: (productId?: string) => void
  closeRecordSale: () => void
  openAddProduct: () => void
  closeAddProduct: () => void
  openAddCategory: () => void
  closeAddCategory: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  addDeliveryOpen: false,
  addDeliveryProductId: null,
  recordSaleOpen: false,
  recordSaleProductId: null,
  addProductOpen: false,
  addCategoryOpen: false,

  openAddDelivery: (productId) => set({ addDeliveryOpen: true, addDeliveryProductId: productId || null }),
  closeAddDelivery: () => set({ addDeliveryOpen: false, addDeliveryProductId: null }),
  openRecordSale: (productId) => set({ recordSaleOpen: true, recordSaleProductId: productId || null }),
  closeRecordSale: () => set({ recordSaleOpen: false, recordSaleProductId: null }),
  openAddProduct: () => set({ addProductOpen: true }),
  closeAddProduct: () => set({ addProductOpen: false }),
  openAddCategory: () => set({ addCategoryOpen: true }),
  closeAddCategory: () => set({ addCategoryOpen: false }),
}))
```

---

## PWA CONFIGURATION

Add to `app/layout.tsx`:
```typescript
export const metadata = {
  manifest: '/manifest.json',
  themeColor: '#E8660A',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'SupplyLink' }
}
```

Create `public/manifest.json`:
```json
{
  "name": "SupplyLink",
  "short_name": "SupplyLink",
  "description": "Smart inventory for your shop",
  "start_url": "/inventory",
  "display": "standalone",
  "background_color": "#F7F5F2",
  "theme_color": "#E8660A",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

---

## RESPONSIVE BREAKPOINTS

```
Mobile:  < 768px  → bottom nav, FAB, card grid, stacked layout
Tablet:  768-1024px → sidebar hidden, hamburger, table view
Desktop: > 1024px → full sidebar + topbar, table view
```

**Mobile-specific:**
- Bottom navigation: Stock | Bills | Alerts | More (4 tabs)
- Floating Action Button (orange circle, bottom right): tapping opens a bottom sheet with "Add delivery" and "Record sale" options
- All modals become full-screen bottom sheets on mobile
- Touch targets minimum 44×44px for all interactive elements

---

## SETUP COMMANDS

Run in this exact order:

```bash
# 1. Create project
npx create-next-app@latest supplylink --typescript --tailwind --eslint --app --src-dir=no
cd supplylink

# 2. Install dependencies
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
npm install prisma @prisma/client
npm install zustand react-hook-form @hookform/resolvers zod
npm install recharts
npm install sonner
npm install lucide-react
npm install @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-dropdown-menu @radix-ui/react-tabs
npm install clsx tailwind-merge
npm install date-fns

# 3. Initialize shadcn/ui
npx shadcn-ui@latest init
# Choose: Default style, slate base color, CSS variables yes

# 4. Add shadcn components
npx shadcn-ui@latest add button input select dialog sheet badge tabs

# 5. Initialize Prisma
npx prisma init

# 6. Add schema (paste the schema from above into prisma/schema.prisma)

# 7. Push schema to Supabase
npx prisma db push

# 8. Generate Prisma client
npx prisma generate

# 9. Run dev
npm run dev
```

---

## CRITICAL RULES FOR THE AGENT

1. **Every API route must validate the Supabase session first.** Never trust client-provided shopId.

2. **All stock updates must be atomic.** Use Prisma transactions (`prisma.$transaction`) when updating multiple records together.

3. **Never hardcode any data.** Every number, label, and list on screen comes from the database.

4. **Stock can never go below 0.** Validate in both API and frontend before allowing a sale.

5. **Mobile first.** Build for mobile viewport first, then enhance for desktop. Test every screen at 375px width.

6. **Loading states everywhere.** Every data-fetching action needs a skeleton or spinner. No content-jumping.

7. **Error states everywhere.** If an API call fails, show a clear message — not a blank screen.

8. **Optimistic updates.** When user taps +/- on quick adjust, update the UI immediately, then sync to server. Roll back if server fails.

9. **The product history page is the most important screen.** It must be fast, complete, and feel great. Spend extra time here.

10. **Keep it simple for the end user.** This is used by a kirana shop owner, not a software engineer. No jargon, large tap targets, Hindi-friendly font (DM Sans supports Devanagari subset).

---

## DEMO DATA (seed script)

Create `prisma/seed.ts` to populate demo data for testing:

```typescript
// Seed with:
// 1 Shop: "Sharma General Store", Lucknow
// 5 Categories: FMCG 🛒, Beverages 🥤, Personal Care 🧴, Household 🧹, Snacks 🍿
// 12 Products across categories with realistic stock levels
// 8 Deliveries over last 3 months with multiple items each
// 20 Sale records distributed across products
// Resulting in: 3 low stock products, 1 out of stock product
```

---

## WHAT PHASE 1 DOES NOT INCLUDE

Do not build these — they are Phase 2:
- Supplier linking / real-time supplier stock visibility
- WhatsApp integration
- Payment processing
- Multi-user / staff accounts
- GST invoice generation (PDF)
- Demand forecasting / AI suggestions
- Analytics dashboard with charts
- Export to Excel/CSV

---

## DELIVERABLE CHECKLIST

Before marking complete, verify:
- [ ] Phone OTP login works
- [ ] Onboarding creates shop + categories
- [ ] Can create a category with custom emoji and color
- [ ] Can create a product under a category
- [ ] Add delivery modal works with multiple products
- [ ] Stock increases correctly after delivery
- [ ] Record sale works, stock decreases
- [ ] Stock cannot go below 0
- [ ] Manual stock adjust works
- [ ] Quick +/- buttons on inventory table work
- [ ] Product history page shows full timeline
- [ ] Price trend chart renders with real data
- [ ] Insights (days remaining, avg cost) are correct
- [ ] Bills page shows all deliveries grouped by month
- [ ] Alerts page shows low/out products
- [ ] Alert badge count in sidebar is accurate
- [ ] All pages work on 375px mobile width
- [ ] Sidebar hidden on mobile, bottom nav visible
- [ ] All modals are bottom sheets on mobile
- [ ] Empty states shown when no data
- [ ] Loading skeletons on all data-fetching screens
- [ ] Toast notifications on all actions

---

*SupplyLink Phase 1 — Build spec v1.0 | April 2026*
