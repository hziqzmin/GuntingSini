## Summary Verdict: **Needs fixes**

Core architecture is clean and well-scoped for Phases 1–3: JPA entities match `V1__init_core_schema.sql` (`ddl-auto: validate` passes), `shopId` tenant scoping is consistently derived from JWT claims in `OwnerServiceController` / `OwnerServiceManager`, `.env` is gitignored and untracked, and `docker-compose.yml` binds Postgres to `127.0.0.1`.

However, there is **1 Critical lockout bug** (an expired JWT in `localStorage` breaks both `/` and `/login`), plus several **High** backend/frontend issues (silent soft-delete on malformed `PATCH` JSON, `/error` masked as `401` on public/login routes, `localStorage` crash on malformed JSON, and bypassed HTML5 form validation) that should be fixed before merging `feat/owner-services` into `master`.

---

## Findings

### `CRITICAL`

#### 1. Expired or invalid JWT in `localStorage` permanently locks out `/` (public shop) and `/login`
- **Location:** [auth.interceptor.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.interceptor.ts#L6-L16), [auth.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.service.ts#L30-L53), [SecurityConfig.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/config/SecurityConfig.java#L65-L80)
- **Why it matters:** `authInterceptor` attaches `Authorization: Bearer <token>` to *every* request matching `http://localhost:8080/api/`—including `GET /api/v1/public/shops/...` and `POST /api/v1/auth/login`—and `AuthService` never checks JWT expiration (`expiresInSeconds` is discarded). In Spring Security's OAuth2 Resource Server, `BearerTokenAuthenticationFilter` runs *before* `permitAll()` authorization rules: when an expired or invalid `Bearer` token is present on a `permitAll()` route, the filter immediately aborts with `401 Unauthorized`. Once a staff member's 12-hour JWT expires (or `JWT_SECRET` rotates), both the public shop page and `/login` fail with `401` until the user manually clears `localStorage` in DevTools.
- **Recommended fix:**
  1. In [auth.interceptor.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.interceptor.ts#L8), skip attaching `Authorization` for `/api/v1/public/` and `/api/v1/auth/login`, and add a `catchError` handler that calls `auth.logout()` + navigates to `/login` on `401` for protected routes.
  2. In [auth.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.service.ts#L30-L53), store/check `exp` (from `expiresInSeconds` or decoded JWT payload) and clear expired tokens in `getToken()`.
  3. On the backend, isolate `/api/v1/public/**` and `/api/v1/auth/login` in an `@Order(1)` `SecurityFilterChain` *without* `.oauth2ResourceServer(...)` so stale client `Authorization` headers can never break public endpoints or re-login.

---

### `HIGH`

#### 2. `PATCH /{serviceId}/status` silently deactivates services on missing or misnamed JSON fields
- **Location:** [OwnerServiceController.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/OwnerServiceController.java#L53-L63)
- **Why it matters:** `StatusUpdateRequest(boolean active)` uses a primitive `boolean` with no `@Valid` or `@NotNull`. If a client sends `{}` or `{"isActive": true}` (an easy mismatch since [ServiceResponse.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/ServiceResponse.java#L15) serializes the field as `isActive`), Jackson defaults primitive `active` to `false` and silently soft-deletes a live service instead of returning `400 Bad Request`.
- **Recommended fix:**
  ```java
  @PatchMapping("/{serviceId}/status")
  public ServiceResponse updateStatus(
          @AuthenticationPrincipal Jwt jwt,
          @PathVariable UUID serviceId,
          @Valid @RequestBody StatusUpdateRequest request
  ) {
      return serviceManager.updateStatus(extractShopId(jwt), serviceId, request.active());
  }

  public record StatusUpdateRequest(@NotNull Boolean active) {}
  ```

#### 3. Spring Security intercepts `/error` dispatches (masks `404`/`400` as `401`) & missing global error handling
- **Location:** [SecurityConfig.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/config/SecurityConfig.java#L70-L75), [AuthController.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/AuthController.java#L36-L38), [OwnerServiceController.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/OwnerServiceController.java#L70), [PublicShopService.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/shop/PublicShopService.java#L24-L26)
- **Why it matters:**
  - `SecurityFilterChain` sets `.anyRequest().authenticated()` without permitting `DispatcherType.ERROR` (or `/error`) and there is no `@RestControllerAdvice`. When an unauthenticated endpoint throws `ResponseStatusException` (e.g., `GET /api/v1/public/shops/does-not-exist` → `404`) or fails `@Valid` (`POST /api/v1/auth/login` with bad email → `400`), Tomcat dispatches `ERROR` to `/error`, which Spring Security's `AuthorizationFilter` intercepts and overwrites with `401 Unauthorized`.
  - Malformed UUID claims in JWTs (`UUID.fromString(...)` in `AuthController` and `OwnerServiceController`) throw unhandled `IllegalArgumentException` (`500` instead of `401`).
  - Invalid path UUIDs (`PUT /api/v1/owner/services/not-a-uuid`) and null/malformed JSON bodies fall through to default error responses with no structured field errors.
- **Recommended fix:** Add `.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()` in `SecurityConfig`, wrap `UUID.fromString` on JWT claims in a shared helper throwing `401`, and add a `@RestControllerAdvice` returning RFC 7807 `ProblemDetail` for `MethodArgumentNotValidException`, `MethodArgumentTypeMismatchException`, `HttpMessageNotReadableException`, and `ResponseStatusException` (also avoid reflecting raw `slug` into the 404 reason string in `PublicShopService`).

#### 4. Missing shop-active check on login, stale `/api/v1/auth/me` claims, and unvalidated JWT `iss` / key length
- **Location:** [AuthService.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/AuthService.java#L33-L46), [AuthController.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/AuthController.java#L26-L43), [SecurityConfig.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/config/SecurityConfig.java#L32-L47), [JwtService.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/JwtService.java#L32)
- **Why it matters:**
  - `AuthService.login()` checks `users.is_active`, but never checks `shops.is_active`: staff belonging to a deactivated shop can still log in and mutate catalog data.
  - `GET /api/v1/auth/me` never queries the database—it only echoes claims from the JWT. A deactivated user or demoted `OWNER` → `BARBER` retains full `OWNER` privileges for up to 12 hours (`expiration-minutes: 720`), and `/auth/me` continues confirming the session as valid.
  - `NimbusJwtDecoder` does not validate `iss` (`"guntingsini"`) even though `JwtService` sets it, and `jwtSecretKey()` does not fail fast at startup if the decoded secret is `< 32` bytes (256 bits).
- **Recommended fix:** Verify `shopRepository.existsByShopIdAndIsActiveTrue(user.getShopId())` in `AuthService.login()`; load the active `User` from DB in `/api/v1/auth/me` (returning `401` if deactivated); configure `decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer("guntingsini"))`; and assert `keyBytes.length >= 32` in `jwtSecretKey()`.

#### 5. Unhandled `JSON.parse` on `localStorage` can white-screen the entire SPA
- **Location:** [auth.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.service.ts#L29-L30), [auth.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.service.ts#L61-L64)
- **Why it matters:** `loadStoredUser()` calls `JSON.parse(raw)` with no `try/catch`. Because `authInterceptor` injects `AuthService` on the very first HTTP call (even on `/`), any corrupted or truncated `gs_user` value in `localStorage` throws an uncaught `SyntaxError` during DI initialization and breaks the entire application. Additionally, `isAuthenticated` reads `localStorage.getItem(...)` inside `computed()`, which is not reactive to external storage changes.
- **Recommended fix:** Store the token in a `signal<string | null>` and wrap `JSON.parse` in `try/catch` (clearing `gs_user` and `gs_access_token` on parse failure).

#### 6. Hardcoded `http://localhost:8080` API URLs & hardcoded CORS origin break real mobile testing and deployments
- **Location:** [auth.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.service.ts#L27), [auth.interceptor.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/core/auth/auth.interceptor.ts#L8), [shop.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/shop.service.ts#L31), [owner-services.service.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services.service.ts#L29), [SecurityConfig.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/config/SecurityConfig.java#L85)
- **Why it matters:** Testing this mobile-first app from an actual phone over LAN (`http://192.168.x.x:4200`) or deploying to staging/production fails completely because `localhost:8080` points to the client device itself, and CORS only allows `http://localhost:4200`.
- **Recommended fix:** Use relative `/api/v1/...` paths with an Angular dev `proxy.conf.json` (or an `environment.ts` `apiBaseUrl`), and externalize `app.cors.allowed-origins` in `application.yaml`.

#### 7. Angular `NgForm` (`novalidate`) bypasses native form validation; modal validation state bleeds across opens
- **Location:** [login-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/auth/login-page.ts#L35-L75), [login-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/auth/login-page.ts#L95-L109), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L201-L288), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L328-L382)
- **Why it matters:** Importing `FormsModule` attaches `NgForm`, which automatically adds `novalidate` to `<form>`. Neither `onSubmit()` nor `saveService()` checks `form.valid` or guards against concurrent submissions (`if (this.saving()) return`), so blank/invalid inputs still fire HTTP requests and rapid Enter presses can create duplicate services. `owner-services-page.ts` is also missing `maxlength="120"` and `maxlength="1000"` to match `ServiceRequest`, never calls `ngForm.resetForm()` when reopening the persistent `<dialog>` (leaving red `:user-invalid` borders from previous modal opens), and hardcodes misleading errors on network/401/500 failures (e.g., showing `"Invalid email or password."` or `"Please check all fields..."` when the server is down or token expired).
- **Recommended fix:** Bind `#svcForm="ngForm"` / `#loginForm="ngForm"`, bail early on `form.invalid || saving()`, call `svcForm.resetForm(this.form)` in `openCreate()`/`openEdit()`, add `maxlength` attributes, and differentiate `401` / `400` / network (`status === 0`) errors.

---

### `MEDIUM`

#### 8. `imageUrl` lacks URL scheme validation (stored XSS vector) & `category` is unconstrained on backend
- **Location:** [ServiceRequest.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/ServiceRequest.java#L15-L19), [OwnerServiceManager.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/OwnerServiceManager.java#L33-L47), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L218-L228)
- **Why it matters:** `imageUrl` only validates `@Size(max = 500)`, allowing `javascript:...` or `data:...` URIs to be stored. `category` accepts arbitrary strings on the backend while the frontend `<select>` only offers `HAIRCUT`, `BEARD`, `WASH`, `COMBO` (editing any other category blanks out the dropdown). Also `toUpperCase()` without `Locale.ROOT` is locale-dependent.
- **Recommended fix:** Validate `imageUrl` with `@Pattern(regexp = "^https?://.*", ...)` (when non-blank), enforce an enum/allowlist for `category` (or handle unknown values in the UI), and use `toUpperCase(Locale.ROOT)`.

#### 9. `isOpenNow` midnight bug (`hour12: false` → `"24:xx"`) & unhandled invalid timezone
- **Location:** [public-shop-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/public-shop-page.ts#L245-L259)
- **Why it matters:** `Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })` formats `00:00–00:59` as `"24:xx"` in several Chromium/ICU builds instead of `"00:xx"`, breaking `nowTime < close` comparisons after midnight. An invalid `s.timezone` throws a `RangeError` inside `computed()` and crashes rendering. The signal also evaluates `new Date()` once using the client's device clock and never updates while the page stays open.
- **Recommended fix:** Use `hourCycle: 'h23'` wrapped in `try/catch` (or compute `isOpenNow` on the backend using `ZonedDateTime.now(ZoneId.of(shop.getTimezone()))` so the shop's authoritative server clock drives the badge).

#### 10. Malaysian `01x` phone numbers break `wa.me` link; `tel:` href is unsanitized
- **Location:** [public-shop-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/public-shop-page.ts#L51), [public-shop-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/public-shop-page.ts#L237-L243)
- **Why it matters:** `s.phone.replace(/\D/g, '')` works for `+60123456789`, but if a shop phone is stored in local Malaysian format (`012-345 6789`, allowed by `DESIGN_SYSTEM.md`), it generates `https://wa.me/0123456789` which fails in WhatsApp (E.164 `60...` required). `[href]="'tel:' + s.phone"` also passes raw unstripped characters to the dialer.
- **Recommended fix:** Normalize local leading `0` to `60` (`digits.startsWith('0') ? '60' + digits.slice(1) : digits`) for `wa.me`, and sanitize `tel:` with `s.phone.replace(/[^\d+]/g, '')`.

#### 11. Touch target specificity override (`min-h-9`/`min-h-10` overrides `44px` floor) & WCAG AA contrast regressions
- **Location:** [styles.css](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/styles.css#L110-L118), [public-shop-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/public-shop-page.ts#L147-L185), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L36-L59), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L116-L164), [dashboard-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/staff/dashboard-page.ts#L31-L54)
- **Why it matters:**
  - In `styles.css`, `:where(button, ...)` is in `@layer base` with `(0,0,0)` specificity, so utility classes `min-h-9` (36px) and `min-h-10` (40px) override `--gs-target-size: 44px` on touchscreens (affecting category filters, `Book`, mobile `Sign out`, `Edit`, `Deactivate`/`Restore`), and `<a>` nav links are excluded from the rule altogether.
  - `<tr [class.opacity-65]="!service.isActive">` dims the entire inactive row, dropping `text-ink-secondary` (`#57534E`) contrast from `7.0:1` down to `~3.4:1` (fails WCAG 2.1 AA `4.5:1`) and fading the `Inactive` pill and `Restore` button.
  - Active sidebar nav item `bg-brass-highlight/20 text-brass-highlight` on `#133A2E` renders at `~3.96:1` contrast for `12px` (`text-xs`) text (below `4.5:1`).
- **Recommended fix:** Use `min-h-11` (`44px`) on mobile touch buttons and sidebar nav links (or enforce `44px` outside `:where()` for `(pointer: coarse)`); replace row-wide `opacity-65` with a subtle `bg-surface-muted/50` row tint while keeping text/pills/actions at full contrast; use `text-white` (or higher-contrast `#F3C476`) for active sidebar links.

#### 12. Responsive table-to-card padding/empty-state bugs & `<dialog>` interaction edge cases
- **Location:** [styles.css](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/styles.css#L189-L232), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L102-L190), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L357-L389)
- **Why it matters:**
  - At `@container (width < 580px)`, `th` (`px-5`), `td` (`px-3`), and Actions `td` (`px-5`) retain desktop horizontal padding inside `tr { padding: 0.75rem }`, causing misaligned left/right edges inside each stacked card. The empty-state `<td colspan="6">` also receives `display: flex; padding-block: 0.25rem;`, collapsing its `py-10` centered layout.
  - `onBackdropClick` (`event.target === dialog`) fires when a user drags text selection inside an input and releases outside on the backdrop, discarding unsaved edits. Pressing `Escape` or clicking the backdrop while `saving()` is `true` closes the modal mid-request. On short mobile viewports / open keyboards, the `<dialog>` card lacks `max-h-[calc(100dvh-2rem)] overflow-y-auto`.
  - `toggleActive()` has no per-row loading guard (rapid double-clicks fire concurrent `PATCH` calls), and `loadServices()` sets `loading.set(true)` after every save/toggle, unmounting the table and losing scroll/focus position.
- **Recommended fix:** Reset `padding-inline: 0` on `th`/`td` inside `@container (width < 580px)` and exclude `td[colspan]` from flex/label rules; prevent `(cancel)` and backdrop close while `saving()`; track `pointerdown` target for backdrop dismissal and add `max-h-[calc(100dvh-2rem)] overflow-y-auto` to the modal card; add a `togglingId` signal and update `services` in-place from mutation responses.

#### 13. Case-insensitive email lookup vs case-sensitive `UNIQUE` constraint, `BigDecimal` scale & `BarberRepository` scoping
- **Location:** [V1__init_core_schema.sql](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/resources/db/migration/V1__init_core_schema.sql#L22), [UserRepository.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/UserRepository.java#L9), [OwnerServiceManager.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/service/OwnerServiceManager.java#L35-L49), [BarberRepository.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/barber/BarberRepository.java#L9)
- **Why it matters:** `users.email` has a case-sensitive `UNIQUE` constraint while login queries `findByEmailIgnoreCaseAndIsActiveTrue` (risking `NonUniqueResultException` and forcing a seq scan on `LOWER(email)`). `OwnerServiceManager.create()` returns unnormalized `BigDecimal` scale (e.g., `25` instead of `25.00`) until re-fetched from Postgres. `BarberRepository.findByUserIdAndIsActiveTrue` does not also assert `shopId == user.getShopId()`.
- **Recommended fix:** Add a Flyway `V2` migration with `CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(email))`; normalize `request.price().setScale(2, RoundingMode.HALF_UP)` in `OwnerServiceManager`; scope barber lookup with `findByUserIdAndShopIdAndIsActiveTrue`.

#### 14. Broken default frontend unit test & missing RBAC/tenant-isolation backend tests
- **Location:** [app.spec.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/app.spec.ts#L17-L22), [BackendApplicationTests.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/test/java/com/guntingsini/BackendApplicationTests.java#L1-L13)
- **Why it matters:** `app.spec.ts` still asserts `'Hello, guntingsini-frontend'` against an `h1` that no longer exists in `app.html` (`<router-outlet />`), so `npm test` fails immediately. Backend only has `contextLoads()` (which requires a running local Postgres) with zero tests verifying `BARBER` → `403` on `/api/v1/owner/**` or cross-shop tenant isolation (`shopB` cannot update `shopA`'s services).
- **Recommended fix:** Update `app.spec.ts` and add Spring MockMvc tests covering auth, RBAC, tenant isolation, and `PATCH /status` validation.

---

### `LOW`

#### 15. `dev_seed.sql` bundled in production JAR, narrow `.gitignore` env rule, and CWD-dependent `.env` import
- **Location:** [dev_seed.sql](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/resources/db/dev_seed.sql#L1-L35), [.gitignore](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/.gitignore#L2), [application.yaml](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/resources/application.yaml#L5)
- **Why it matters:** Placing `dev_seed.sql` under `src/main/resources/db/` copies demo credentials/BCrypt hashes into `target/classes` and the packaged JAR. `.gitignore` ignores `.env` but not `.env.local` / `.env.prod`. `optional:file:../.env[.properties]` only works when launched with `backend/` as CWD.
- **Recommended fix:** Move `dev_seed.sql` to a top-level `scripts/` or `backend/db-seed/` directory outside `src/main/resources`, ignore `.env.*` with `!.env.example` in `.gitignore`, and document/support standard env vars for container/root execution.

#### 16. `DashboardPage` logs staff out on transient network errors
- **Location:** [dashboard-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/staff/dashboard-page.ts#L196-L201)
- **Why it matters:** `fetchMe()` calls `this.onLogout()` on *any* error—including temporary Wi-Fi drops (`status === 0`) or backend restarts (`502/503`)—forcing unnecessary re-logins.
- **Recommended fix:** Only call `onLogout()` when `err.status === 401` (or centralize `401` logout in `authInterceptor`) and show a retryable banner for transient errors.

#### 17. Duplicated Owner sidebar layout & minor screen-reader polish
- **Location:** [dashboard-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/staff/dashboard-page.ts#L13-L73), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L18-L72), [owner-services-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/owner/owner-services-page.ts#L147-L164), [public-shop-page.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/features/public/public-shop-page.ts#L174-L188)
- **Why it matters:** The Owner `<aside>` is copy-pasted and already diverging (`Session Active` email box is on Dashboard but absent on Owner Services). Repeated `Book`, `Edit`, and `Deactivate`/`Restore` buttons lack service-specific `aria-label`s, and `◷` on `public-shop-page.ts:174` is missing `aria-hidden="true"`.
- **Recommended fix:** Extract a shared `OwnerShellComponent` parent route before Phase 4/5 adds more owner screens, add `[attr.aria-label]="'Edit ' + service.name"` (and similar for `Book` / `Deactivate`), and wrap `◷` in `<span aria-hidden="true">◷</span>`.

#### 18. Login timing oracle, missing rate limiting, and JVM UTC timezone skipped in tests
- **Location:** [AuthService.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/auth/AuthService.java#L34-L40), [BackendApplication.java](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/backend/src/main/java/com/guntingsini/BackendApplication.java#L12)
- **Why it matters:** Skipping BCrypt when an email is not found lets an attacker enumerate valid staff emails via response timing (~60–100 ms delta), and `/api/v1/auth/login` has no rate limiting. Also `TimeZone.setDefault(UTC)` in `main()` does not execute under JUnit (`BackendApplicationTests` ran in `+08:00`), which can mask timezone bugs once Phase 4 adds booking date/slot logic.
- **Recommended fix:** Always run `passwordEncoder.matches()` against a dummy BCrypt hash when user lookup misses; add login rate limiting before public launch; and set `-Duser.timezone=UTC` in `maven-surefire-plugin` (or inject a `Clock` / explicit `ZoneId`).

---

## Test & Build Results

- **Backend (`cd backend && ./mvnw test`):** **PASSED** (`1` test run, `0` failures, `0` errors; Flyway validated V1 and Hibernate `ddl-auto: validate` succeeded against local PostgreSQL `16.16` on `localhost:5433`).
  - *Warnings noted:* Dynamic ByteBuddy/Mockito agent loading warning (`-XX:+EnableDynamicAgentLoading`), Maven `401` prefix metadata warnings for Flyway commercial repos (non-fatal), and test execution ran in `+08:00` instead of `UTC`.
- **Frontend (`cd frontend && npm run build`):** **PASSED** (`main-C7ICNJO2.js` 348.11 kB raw / 89.55 kB transfer, `styles-PQIZRG7J.css` 25.50 kB raw / 4.97 kB transfer, `0` warnings/errors, well within the 500 kB initial budget).
  - *Note:* `npm test` was not run per scope, but [app.spec.ts](file:///Users/hziqzmin/My%20Projects/Gunting%20Sini/frontend/src/app/app.spec.ts#L21) currently asserts `'Hello, guntingsini-frontend'` and will fail until updated.

---

## Top 3 Quick Wins Before Merging `feat/owner-services` → `master`

1. **Fix the expired-token lockout (`CRITICAL` #1):** Stop attaching `Bearer` tokens to `/api/v1/public/` and `/api/v1/auth/login` in `authInterceptor`, check JWT `exp` + handle `401` logout cleanly, and wrap `JSON.parse` in `try/catch` in `AuthService`.
2. **Harden `PATCH /{serviceId}/status` & `/error` handling (`HIGH` #2 & #3):** Change `StatusUpdateRequest` to `@NotNull Boolean active` with `@Valid`, permit `DispatcherType.ERROR` in `SecurityConfig` so `404`/`400` aren't turned into `401`, and add a minimal `@RestControllerAdvice` for `ProblemDetail` + `IllegalArgumentException` on JWT UUID claims.
3. **Wire up `NgForm` validation & modal reset (`HIGH` #7):** Add `#svcForm="ngForm"` / `#loginForm="ngForm"` validity checks, double-submit guards, `maxlength` limits, and `resetForm()` on modal open/close so invalid data cannot bypass the UI or leak red borders across edits.
