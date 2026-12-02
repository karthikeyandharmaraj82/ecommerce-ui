# ShopEasy (scope: ../ecommerce + this repo only; ignore sibling projects)

## Layout
- `./` ecommerce-ui: React 18 CRA, MUI 5, react-router 6, react-toastify. Dev proxy -> :8081.
- `../ecommerce` backend: Spring Boot, Java 17, Gradle, JPA/MySQL (db `ecommerce`, auto-created, ddl-auto=update), JWT auth, port 8081. Config: `src/main/resources/application.properties` (holds DB creds; never copy into docs/chat).
  Packages `com.ecommerce.{auth,config,controller,dto,exception,model,repository,service}`; `DataSeeder` seeds data.

## API (all `/api`)
auth: POST register, login | categories: GET, POST | products: GET, GET/{id} (read-only; sellers write via /business/products)
orders: POST (OrderRequest: shippingAddressId, billingAddressId?, paymentMethod?, items[productId,quantity]), GET/{id}
customers/me: GET, PUT, settings GET/PUT, returns GET/POST/DELETE{id}(cancel), addresses GET/POST/PUT{id}/DELETE{id}, orders GET, orders/{id} GET

## UI map (src/)
- `index.js` providers: ThemeProvider(`theme.js`) > Router > AuthProvider > CartProvider. Routes in `App.js`: / , /products/:id, /cart, /login, /register, plus protected /checkout, /account, /orders/:id.
- `services/*Service.js` wrap `apiClient.apiFetch` (adds Bearer token from localStorage `ecommerce.token`).
- `pages/`, `components/` (Navbar, ProductCard, AddressFormDialog, ProtectedRoute), `contexts/` (Auth, Cart).

## Conventions
- Theme = ERP brown (primary #8B4513, Inter font, white AppBar). Style via MUI theme (`theme.js`); don't hardcode colors in `sx`.
- Account tabs (Returns & Refunds, Payment Settings, Account Settings) live in `components/AccountExtras.js`, backed by `/api/customers/me/{returns,settings}`; `utils/accountStore.js` only holds PAYMENT_OPTIONS.
- Checkout sends `paymentMethod` (COD|CARD|UPI|NET_BANKING, default COD); backend persists it on Order (defaults to customer default).
- Run: `npm start` (UI), `./gradlew bootRun` (API, needs MySQL). Verify UI with `npx react-scripts build`.
- Roles: CUSTOMER and BUSINESS (Customer.role, JWT principal authority ROLE_*). Business UI at `/business` (`pages/BusinessDashboardPage.js`, `services/businessService.js`); `ProtectedRoute role=` guards. Business API `/api/business/**` (BusinessController): order flow PLACED>ACCEPTED>SHIPPED>DELIVERED (CANCELLED with note allowed at any point before DELIVERED; restores stock); return flow REQUESTED>APPROVED>PICKED_UP>REFUNDED (or REJECTED). Customer may cancel PLACED orders (`POST /customers/me/orders/{id}/cancel`). Product/category writes are BUSINESS-only. Business user is seeded by `DataSeeder` (props `business.seed.email|password`); business users self-register on /register (accountType BUSINESS); Sellers are scoped: Product.seller, Order.seller; checkout splits an order into one Order per seller (POST /orders returns a list); business endpoints only touch own orders/returns/products. Product writes are only via `/api/business/products` (public `/api/products` is read-only). DataSeeder assigns pre-existing products/orders to the seeded business.
- Inventory: stock changes ONLY via `StockService.record` (ledger table `stock_movements`). Order placement checks stock but does not deduct; ACCEPT deducts, CANCEL of an accepted/shipped order restores (flag `Order.stockDeducted`). Business adds/removes stock via `POST /api/business/products/{id}/stock` {add,quantity,note; note required for remove}, history `GET .../stock-movements`. Editing a product ignores stock.
- Discounts: `Discount` entity (percent, startsAt, endsAt; no overlap per product). Business API `/api/business/products/{id}/discounts` (POST: startsAt omitted = immediate; DELETE ends an active one or removes a scheduled one). ProductDto exposes discountedPrice/discountPercent/discountEndsAt; order unit price = effective price at placement (`DiscountService.effectivePrice`). UI: `components/PriceTag.js`, `components/DiscountDialog.js`; cart refreshes prices on load.
