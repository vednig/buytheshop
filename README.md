# BuyTheShop

BuyTheShop is a marketplace and acquisition intelligence concept for digital businesses. The current application is an **interactive prototype**, not a production marketplace: all listings and their metrics are fictional, and no metric is verified. It must not be used for investment or transaction decisions.

## Run locally

```bash
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `bun run build` for a production build and `bunx eslint app/page.js app/layout.js` to lint the marketplace code. The repository-wide lint currently reports a pre-existing React purity error in `components/ui/sidebar.jsx`.

The preview supports search, category and price filters, sorting, a session-only shortlist, and listing details. Refreshing the page clears the shortlist.

## From prototype to production

Production use requires a backend and persistent listings, accounts and authorization, seller onboarding, secure financial integrations and verification, messaging and offers, a regulated escrow/payment partner, legal and jurisdiction review, fraud prevention, operational monitoring, and privacy and security reviews. Forecasting and scoring would also need validated inputs, transparent methods, backtesting, and appropriate legal review. None of these are provided by the prototype.

The prototype uses clearly labeled sample data instead of simulated verification or a fake checkout. This is safer than making unsupported claims about live data or transactions. No market statistics are represented as facts without an attributable source.

### Payment design decision to validate

For acquisition transactions, evaluate a specialist escrow partner rather than treating a marketplace payout as escrow; neither is integrated yet. [Escrow.com's published USD standard schedule](https://www.escrow.com/fee-calculator) lists 2.4% for $5,000.01–$50,000 ($130 minimum), or $240 on a $10,000 transaction, before other applicable charges. Its $50 minimum for transactions up to $5,000 is significant at the low end: 50% of a $100 sale. A lower-cost alternative for ordinary marketplace payments, [Stripe Connect](https://stripe.com/connect/pricing), lists $2 per active account per month and 0.25% + $0.25 per payout when the platform handles pricing, in addition to processing fees. That is $27.25 for one $10,000 payout and one active account before processing and other charges, but the services are not equivalent: a payout is not a substitute for escrow and agreed release conditions. Confirm current fees, product eligibility, country coverage, licensing and terms before selecting a provider; consider a separate flow for low-value sales.
