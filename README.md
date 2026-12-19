# Kessler, Orbital Salvage Co.

A five-screen shopping flow for a store that sells things that fell out of orbit. Every product is a numbered lot, sold as found.

**Live:** https://kessler-salvage.vercel.app

**Walkthrough (70 seconds, listing to order placed):** [docs/walkthrough.mp4](docs/walkthrough.mp4)

## Setup

Needs Node 24 and pnpm 10.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # 217 unit tests
pnpm typecheck
pnpm lint
pnpm build      # output in dist/
pnpm preview    # serve the production build
```

There is no backend and no environment file. Products, coupons, addresses and banks are JSON and TypeScript under `src/data`, served through a mock API with a short delay.

Things to try:

| What                      | How                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| Payment failure and retry | Pay with UPI ID `fail@upi`, or card `4000 0000 0000 0002`                                       |
| Card network detection    | `4111 1111 1111 1111` (Visa), `5555 5555 5555 4444` (Mastercard), `6521 0000 0000 0007` (RuPay) |
| Cash on delivery limit    | Push the bag to ₹5,000 or more and the option locks with the reason                             |
| Catalogue error state     | Open `/?fail=1`, then press Try again                                                           |
| Paused coupon             | Apply `DEBRIS500`, then remove lots until the bag is under ₹7,999                               |
| Coupon codes              | `SALVAGE200` `REENTRY15` `ORBIT10` `FIRSTLOT` `HEATSHIELD` `DEBRIS500` `FREEFALL` `DECAY250`    |

## Screens

|                 | Desktop, 1440                                                     | Mobile, 390                                                                               |
| --------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 01 Listing      | ![Listing, desktop](docs/screenshots/01-listing-desktop.png)      | <img src="docs/screenshots/01-listing-mobile.png" width="260" alt="Listing, mobile">      |
| 02 Bag          | ![Bag, desktop](docs/screenshots/02-bag-desktop.png)              | <img src="docs/screenshots/02-bag-mobile.png" width="260" alt="Bag, mobile">              |
| 03 Coupons      | ![Coupons, desktop](docs/screenshots/03-coupons-desktop.png)      | <img src="docs/screenshots/03-coupons-mobile.png" width="260" alt="Coupons, mobile">      |
| 04 Checkout     | ![Checkout, desktop](docs/screenshots/04-checkout-desktop.png)    | <img src="docs/screenshots/04-checkout-mobile.png" width="260" alt="Checkout, mobile">    |
| 05 Order placed | ![Order placed, desktop](docs/screenshots/05-success-desktop.png) | <img src="docs/screenshots/05-success-mobile.png" width="260" alt="Order placed, mobile"> |

## Stack

| Choice                                | Why                                                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite + React 19 + TypeScript (strict) | The brief has no backend and no SEO need, so a client-side app is the smallest thing that does the job. Strict types keep the money maths honest. |
| React Router 7                        | Each screen is a real URL. Listing filters, sort and search live in the query string, so Back, refresh and shared links all work.                 |
| Zustand with `persist`                | Four small stores (bag, wishlist, checkout, orders) saved to `localStorage`. Less ceremony than Redux, and selectors keep re-renders narrow.      |
| Tailwind v4                           | Tokens are declared once in `src/index.css` and Tailwind's default palette and radii are switched off, so nothing off-system can slip in.         |
| Vitest                                | The rules that can cost money (pricing, coupons, card and UPI validation, delivery) are pure functions with tests.                                |
| No component library                  | Sheet, popover, stepper, toast and the rest are written for this store. The look depends on them not resembling anyone else's.                    |
| Self-hosted fonts                     | Big Shoulders Display, Hanken Grotesk and Martian Mono through Fontsource. No third-party requests at runtime.                                    |

## How the code is laid out

```
src/
  domain/      pure rules: pricing, coupons, payment, delivery, order, receipt. No React.
  data/        catalogue, coupons, addresses, banks
  api/         mock catalogue and payment calls
  store/       persisted Zustand stores, with cross-tab sync
  hooks/       useTotals, useProducts and friends
  components/  ui/ (kit), layout/ (shell, header, footer), order/ (price manifest, thumbs)
  features/    listing/ bag/ coupons/ checkout/ success/
```

Components never do arithmetic. Every screen reads totals from one hook, `useTotals`, which calls `domain/pricing`. That is what keeps the bag count, coupon and payable amount the same on every screen.

## Write-up

### Design direction

I did not want another rounded, pastel storefront. The store is a salvage yard for space debris, so the interface is its paperwork: lot numbers, manifests, ticket stubs and a rubber stamp.

- **One accent.** Kapton yellow is used as a fill only, always with ink on top. Red appears only when something is wrong. Everything else is warm grey and ink.
- **Type does the work.** A condensed display face for titles and prices, a plain grotesk for reading, a mono for lot numbers and labels.
- **Monochrome photographs.** The plates are real public-domain photographs (credits in `public/plates/CREDITS.md`), rendered in one tone so sixteen unrelated images sit together as one catalogue.
- **Square corners, hairlines, one chamfer.** The clipped corner belongs to the primary button and the photo wells and nothing else. Shadows exist only on things that float.
- **Borrowed from Quickeee:** the yellow and black, the forward slant on the titles and the 60-minute delivery promise. The layout, components, photographs and copy are my own.
- **Checkout goes quiet.** The header drops the stripe and navigation, and the page becomes numbered sections beside a summary that stays in view.
- **Motion is short and has a reason.** Presses, sheets and toasts ease out in under 400ms. The only showpiece is the PAID stamp. Reduced motion turns all of it off.

### Key decisions and trade-offs

- **Coupons pause instead of vanishing.** If the bag drops below a coupon's minimum, the coupon stays attached, contributes nothing and says what is missing. Removing it silently felt like the store taking something away.
- **Free delivery is judged before the coupon.** Otherwise applying a coupon could add a delivery fee, which reads as a trick.
- **Money is whole rupees end to end**, formatted in one place with Indian grouping.
- **A line is a product plus a variant.** Changing a variant to one already in the bag merges the two lines and caps the quantity at ten.
- **Variant picker is a bottom sheet on touch and a popover on desktop.** Two components for one job, but each feels right where it is used.
- **Card details never leave component state.** Only the network and last four digits reach the order record. Leaving checkout mid-payment places no order.
- **The order is a snapshot.** The receipt shows the prices and coupon as paid, even if the catalogue changes later, and survives a refresh.
- **The bag is cleared at payment, not on "Continue shopping".** Otherwise going Back from the receipt and adding something new could be wiped by a later click.
- **Stored state is validated on load.** Corrupt or stale `localStorage` falls back to defaults, and an error boundary catches the rest.
- **Trade-off: no component tests.** I spent the testing time on the domain rules and on running the whole flow in a browser at 360, 768 and 1440. The UI layer is covered by that run, not by unit tests.
- **Trade-off: light theme only.** The palette is built around paper and ink. A dark version would need a second design, not an inverted one.

### What I would improve

- Component and end-to-end tests in the repo, run in CI.
- A pass with a real screen reader and on Safari and Firefox. I tested in Chrome with keyboard only.
- A product detail page. The catalogue card carries everything today, which limits how much each lot can say.
- On short desktop windows (under about 650px tall) the bag's checkout button needs a small scroll.
- The category tabs scroll on narrow screens without a visual hint that there is more.
- Images are single-size JPEGs. They should be responsive `srcset` in AVIF or WebP.
- The expiry field shows a half-typed year for a moment when someone types four digits.
- A real backend would move stock, coupon and price checks server-side. Here the client is trusted because there is nothing else.
