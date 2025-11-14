import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  real,
  unique,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for email/password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  password: varchar("password"), // Nullable to support migration from Replit Auth
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["user", "admin"] }).notNull().default("user"), // User role for authorization
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  referralCode: varchar("referral_code").unique(), // Unique referral code for well owner referrals
  walletAddress: varchar("wallet_address").unique(), // Solana wallet address (verified ownership)
  verificationNonce: text("verification_nonce"), // Challenge nonce for wallet signature verification
  verificationTimestamp: timestamp("verification_timestamp"), // When wallet ownership was cryptographically verified
  verificationSignature: text("verification_signature"), // User's signature proving wallet ownership
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Water wells registered in the system
export const wells = pgTable("wells", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  location: text("location").notNull(),
  coordinates: text("coordinates").notNull(),
  description: text("description").notNull(),
  flowRateGpm: integer("flow_rate_gpm").notNull(),
  establishmentYear: integer("establishment_year"),
  qualityGrade: varchar("quality_grade", { enum: ["excellent", "good", "fair", "poor"] }).notNull(),
  phLevel: real("ph_level"),
  totalHardness: integer("total_hardness"),
  chlorineLevel: real("chlorine_level"),
  ironLevel: real("iron_level"),
  isVerified: boolean("is_verified").default(false),
  isBaseline: boolean("is_baseline").default(false),
  tokensIssued: integer("tokens_issued").default(0),
  dailyEarnings: decimal("daily_earnings", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// G69 tokens
export const tokens = pgTable("tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  holderId: varchar("holder_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 4 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 4 }), // 4.2% platform fee on purchases
  paymentMethod: varchar("payment_method", { enum: ["stripe", "sol", "simulation"] }).notNull().default("simulation"), // Payment method used
  paymentIntentId: varchar("payment_intent_id").unique(), // Stripe payment intent ID (prevent replay attacks)
  blockchainTxId: varchar("blockchain_tx_id").unique(), // Solana transaction signature (for SOL payments)
  walletAddress: varchar("wallet_address"), // User's Solana wallet address
  purchaseDate: timestamp("purchase_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community voting for well verification
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  voterId: varchar("voter_id").notNull().references(() => users.id),
  voteType: varchar("vote_type", { enum: ["yes", "no"] }).notNull(),
  votingPower: integer("voting_power").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  // Ensure one vote per user per well
  unique("unique_vote_per_well").on(table.wellId, table.voterId),
]);

// Partner locations for token redemption
export const partnerLocations = pgTable("partner_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address"),
  distance: text("distance"),
  hours: text("hours"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Token redemptions at verified locations
export const redemptions = pgTable("redemptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  locationName: text("location_name").notNull(), // Keep for backward compatibility
  wellId: varchar("well_id").references(() => wells.id), // Reference to verified well
  partnerId: varchar("partner_id").references(() => partnerLocations.id), // Reference to partner location
  tokensRedeemed: integer("tokens_redeemed").notNull(),
  gallonsReceived: real("gallons_received").notNull(),
  wellOwnerAmount: decimal("well_owner_amount", { precision: 10, scale: 4 }), // 97% to well owner
  platformFee: decimal("platform_fee", { precision: 10, scale: 4 }), // 3% platform fee on redemptions
  blockchainTxId: text("blockchain_tx_id"), // Solana burn transaction signature (hybrid mode)
  redemptionCode: varchar("redemption_code", { length: 50 }).unique(), // Pickup confirmation code for consumers
  status: varchar("status", { enum: ["pending", "confirmed", "fulfilled", "cancelled"] }).notNull().default("pending"),
  confirmationTimestamp: timestamp("confirmation_timestamp"),
  fulfillmentTimestamp: timestamp("fulfillment_timestamp"),
  pickupDate: timestamp("pickup_date"),
  redemptionDate: timestamp("redemption_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  
  // Delivery redemption fields
  redemptionType: varchar("redemption_type", { enum: ["pickup", "delivery"] }).notNull().default("pickup"),
  shippingAddress: jsonb("shipping_address"), // { name, street, city, state, zip, country, phone }
  containerType: varchar("container_type"), // e.g., "34oz-6pack"
  containerCost: decimal("container_cost", { precision: 10, scale: 2 }), // Cost of glass bottles
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }), // Calculated shipping cost
  handlingFee: decimal("handling_fee", { precision: 10, scale: 2 }), // Fixed $10 handling fee
  trackingNumber: varchar("tracking_number"), // Shipping carrier tracking number
  deliveryStatus: varchar("delivery_status", { enum: ["pending_payment", "payment_received", "processing", "shipped", "delivered", "cancelled"] }), // Delivery tracking status
  stripeDeliveryPaymentIntentId: varchar("stripe_delivery_payment_intent_id").unique(), // Stripe payment for delivery
  shippingCarrier: varchar("shipping_carrier"), // e.g., "USPS", "UPS", "FedEx"
  estimatedDeliveryDate: timestamp("estimated_delivery_date"), // Estimated delivery date
});

// Well documents for verification (water quality reports, permits, etc.)
export const wellDocuments = pgTable("well_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileType: varchar("file_type", { enum: ["pdf", "image", "document", "other"] }).notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Pricing history for analytics
export const priceHistory = pgTable("price_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  price: decimal("price", { precision: 10, scale: 4 }).notNull(),
  networkWells: integer("network_wells").notNull(),
  networkGpm: integer("network_gpm").notNull().default(0),
  tokenHolders: integer("token_holders").notNull(),
  dailyRedemptions: integer("daily_redemptions").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Distribution batches - created on each token purchase
export const distributionBatches = pgTable("distribution_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenPurchaseId: varchar("token_purchase_id").notNull().references(() => tokens.id),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // Full purchase amount
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).notNull(), // 20% platform fee
  wellPoolAmount: decimal("well_pool_amount", { precision: 10, scale: 2 }).notNull(), // 80% to well owners
  distributionDate: timestamp("distribution_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Individual well earnings from each distribution batch
export const wellEarnings = pgTable("well_earnings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull().references(() => distributionBatches.id),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  redemptionCount: integer("redemption_count").notNull(), // Redemptions in calculation period
  sharePercentage: decimal("share_percentage", { precision: 5, scale: 2 }).notNull(), // % of pool
  createdAt: timestamp("created_at").defaultNow(),
});

// Withdrawal requests from well owners
export const withdrawals = pgTable("withdrawals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  userId: varchar("user_id").notNull().references(() => users.id), // Well owner
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { enum: ["pending", "processing", "completed", "failed"] }).notNull().default("pending"),
  stripePayoutId: varchar("stripe_payout_id"), // For tracking Stripe payouts
  requestDate: timestamp("request_date").defaultNow(),
  completedDate: timestamp("completed_date"),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Redemption payouts - tracks USD payments to well owners
export const redemptionPayouts = pgTable("redemption_payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  redemptionId: varchar("redemption_id").notNull().references(() => redemptions.id),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  wellOwnerId: varchar("well_owner_id").notNull().references(() => users.id),
  tokensRedeemed: integer("tokens_redeemed").notNull(),
  referencePrice: decimal("reference_price", { precision: 10, scale: 6 }).notNull(), // 15-min TWAP
  wellOwnerAmount: decimal("well_owner_amount", { precision: 10, scale: 4 }).notNull(), // 97% payout
  platformFee: decimal("platform_fee", { precision: 10, scale: 4 }).notNull(), // 3% fee
  usdPayoutAmount: decimal("usd_payout_amount", { precision: 10, scale: 2 }).notNull(), // Actual USD to transfer
  paymentStatus: varchar("payment_status", { enum: ["pending", "queued", "processing", "completed", "failed"] }).notNull().default("pending"),
  settlementMethod: varchar("settlement_method", { enum: ["bank_transfer", "stripe_payout"] }).default("bank_transfer"),
  stripePayoutId: varchar("stripe_payout_id"), // Stripe payout reference
  bankAccountLast4: varchar("bank_account_last4"), // For display purposes
  settlementDate: timestamp("settlement_date"), // T+1 from redemption
  completedDate: timestamp("completed_date"),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reserve pool - tracks USDC reserve for redemption payouts
export const reservePool = pgTable("reserve_pool", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  usdcBalance: decimal("usdc_balance", { precision: 18, scale: 6 }).notNull().default("0"), // USDC reserve balance
  pendingObligations: decimal("pending_obligations", { precision: 18, scale: 6 }).notNull().default("0"), // Pending redemption payouts
  totalInflows: decimal("total_inflows", { precision: 18, scale: 6 }).notNull().default("0"), // Cumulative deposits
  totalOutflows: decimal("total_outflows", { precision: 18, scale: 6 }).notNull().default("0"), // Cumulative payouts
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Water quality test results - lab-verified test history
export const qualityTests = pgTable("quality_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  testDate: timestamp("test_date").notNull(),
  labName: text("lab_name").notNull(), // Third-party lab name
  labCertNumber: varchar("lab_cert_number"), // Lab certification number
  testType: varchar("test_type", { enum: ["routine", "comprehensive", "epa_compliance", "emergency"] }).notNull(),
  phLevel: real("ph_level"),
  totalHardness: integer("total_hardness"), // ppm as CaCO3
  chlorineLevel: real("chlorine_level"), // mg/L
  ironLevel: real("iron_level"), // mg/L
  bacteriaCount: integer("bacteria_count"), // CFU/100mL
  nitrateLevel: real("nitrate_level"), // mg/L
  leadLevel: real("lead_level"), // ppb
  arsenicLevel: real("arsenic_level"), // ppb
  tdsLevel: integer("tds_level"), // Total dissolved solids (ppm)
  turbidity: real("turbidity"), // NTU
  overallGrade: varchar("overall_grade", { enum: ["excellent", "good", "fair", "poor", "fail"] }).notNull(),
  epaCompliant: boolean("epa_compliant").default(true),
  whoCompliant: boolean("who_compliant").default(true),
  notes: text("notes"),
  reportUrl: text("report_url"), // Link to full lab report PDF
  testStripPhotoUrl: text("test_strip_photo_url"), // Photo of physical test strip
  verifiedBy: varchar("verified_by").references(() => users.id), // Admin who verified
  verifiedAt: timestamp("verified_at"),
  
  // On-chain attestation fields for immutable water quality records
  hash: text("hash"), // SHA-256 hash of canonical test data
  onChainTxSignature: text("on_chain_tx_signature"), // Solana transaction signature
  onChainStatus: varchar("on_chain_status", { enum: ["pending", "confirmed", "failed"] }), // Blockchain commitment status
  committedSlot: integer("committed_slot"), // Solana slot number for verification
  committedAt: timestamp("committed_at"), // Timestamp when committed on-chain
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Testing schedules for wells
export const testingSchedules = pgTable("testing_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  frequency: varchar("frequency", { enum: ["weekly", "biweekly", "monthly", "quarterly", "annual"] }).notNull(),
  testType: varchar("test_type", { enum: ["routine", "comprehensive", "epa_compliance"] }).notNull(),
  nextTestDate: timestamp("next_test_date").notNull(),
  labName: text("lab_name").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quality alerts and incidents
export const qualityAlerts = pgTable("quality_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellId: varchar("well_id").notNull().references(() => wells.id),
  testId: varchar("test_id").references(() => qualityTests.id),
  severity: varchar("severity", { enum: ["info", "warning", "critical", "emergency"] }).notNull(),
  alertType: varchar("alert_type", { enum: ["contamination", "compliance_failure", "quality_degradation", "testing_overdue"] }).notNull(),
  description: text("description").notNull(),
  actionTaken: text("action_taken"),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Time-weighted metrics for anti-manipulation pricing
export const metricsWindows = pgTable("metrics_windows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metricType: varchar("metric_type", { enum: ["wells", "redemptions", "holders"] }).notNull(),
  windowStart: timestamp("window_start").notNull(),
  windowEnd: timestamp("window_end").notNull(),
  rawValue: real("raw_value").notNull(), // Current spot value
  twmaValue: real("twma_value").notNull(), // Time-weighted moving average (24h EWMA)
  decayFactor: real("decay_factor").default(0.9), // Lambda for exponential weighting
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_metrics_type_time").on(table.metricType, table.windowEnd),
]);

// Daily mint limits to prevent flash manipulation
export const dailyMintLimits = pgTable("daily_mint_limits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  mintedTokens: integer("minted_tokens").default(0),
  mintedUSD: decimal("minted_usd", { precision: 12, scale: 2 }).default("0"),
  maxTokensPerDay: integer("max_tokens_per_day").default(25000),
  maxUSDPerDay: decimal("max_usd_per_day", { precision: 12, scale: 2 }).default("500"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique("unique_date_limit").on(table.date),
]);

// Price change limits (±5% per 24h)
export const priceChangeLimits = pgTable("price_change_limits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  windowStart: timestamp("window_start").notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 6 }).notNull(),
  currentPrice: decimal("current_price", { precision: 10, scale: 6 }).notNull(),
  maxIncreasePercent: real("max_increase_percent").default(5.0), // +5% max per 24h
  maxDecreasePercent: real("max_decrease_percent").default(5.0), // -5% max per 24h
  createdAt: timestamp("created_at").defaultNow(),
});

// Oracle data for DEX price feeds (Jupiter TWAP)
export const oracleFeeds = pgTable("oracle_feeds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: varchar("source", { enum: ["jupiter_twap", "centralized_backup", "internal"] }).notNull(),
  tokenPair: varchar("token_pair").notNull(), // e.g., "G69/USDC"
  price: decimal("price", { precision: 12, scale: 6 }).notNull(),
  variance: real("variance"), // Price variance/volatility measure
  confidence: real("confidence").default(1.0), // Feed confidence score 0-1
  windowMinutes: integer("window_minutes").default(15), // TWAP window
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_oracle_source_time").on(table.source, table.createdAt),
]);

// Reserve pool snapshots for monitoring
export const reserveSnapshots = pgTable("reserve_snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalReserveUSD: decimal("total_reserve_usd", { precision: 14, scale: 2 }).notNull(),
  inflowUSD: decimal("inflow_usd", { precision: 12, scale: 2 }).default("0"), // Purchases
  outflowUSD: decimal("outflow_usd", { precision: 12, scale: 2 }).default("0"), // Redemptions
  obligationsUSD: decimal("obligations_usd", { precision: 12, scale: 2 }).notNull(), // Outstanding redemption obligations
  bufferPercent: real("buffer_percent").notNull(), // Reserve / Obligations ratio
  rolling30DayAvgRedemptions: decimal("rolling_30day_avg_redemptions", { precision: 12, scale: 2 }),
  minRequiredReserve: decimal("min_required_reserve", { precision: 12, scale: 2 }), // 30 days * avg daily redemptions
  isCompliant: boolean("is_compliant").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Overflow queue for throttled requests
export const mintQueue = pgTable("mint_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  requestedTokens: integer("requested_tokens").notNull(),
  requestedUSD: decimal("requested_usd", { precision: 10, scale: 2 }).notNull(),
  queueReason: varchar("queue_reason", { enum: ["daily_limit", "price_cap", "oracle_band"] }).notNull(),
  status: varchar("status", { enum: ["queued", "processed", "expired"] }).default("queued"),
  priorityScore: integer("priority_score").default(0), // FIFO = timestamp-based
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Circuit breaker events for DEX/platform price divergence monitoring
export const circuitBreakerEvents = pgTable("circuit_breaker_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: varchar("event_type", { enum: ["divergence_detected", "throttle_triggered", "throttle_cleared"] }).notNull(),
  dexPrice: decimal("dex_price", { precision: 12, scale: 6 }).notNull(),
  platformPrice: decimal("platform_price", { precision: 12, scale: 6 }).notNull(),
  divergencePercent: real("divergence_percent").notNull(),
  durationMinutes: integer("duration_minutes"), // How long divergence persisted
  throttleActive: boolean("throttle_active").default(false),
  publicMessage: text("public_message"), // Transparent public log
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_circuit_breaker_time").on(table.createdAt),
]);

// Well referral program - 100k token rewards for verified well referrals
export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerId: varchar("referrer_id").notNull().references(() => users.id), // User who shared the referral link
  referredUserId: varchar("referred_user_id").notNull().references(() => users.id), // New user who signed up
  referredWellId: varchar("referred_well_id").references(() => wells.id), // Well registered by referred user
  status: varchar("status", { enum: ["pending", "verified", "rewarded", "cancelled"] }).notNull().default("pending"),
  tokensAwarded: integer("tokens_awarded").default(100000), // 100k tokens per verified well
  verifiedAt: timestamp("verified_at"), // When the referred well was verified
  rewardedAt: timestamp("rewarded_at"), // When tokens were credited to referrer
  createdAt: timestamp("created_at").defaultNow(),
});

// ATM API keys for external machine integration
export const atmApiKeys = pgTable("atm_api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiKey: varchar("api_key").notNull().unique(), // SHA256 hashed API key
  name: text("name").notNull(), // Descriptive name (e.g., "ATM-001 - Colebrook NH")
  locationDescription: text("location_description"), // Physical location of the ATM
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
});

// Treasury configuration - single global record tracking treasury state
export const treasuryConfig = pgTable("treasury_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address").notNull(), // Solana treasury wallet public key
  currentBalance: decimal("current_balance", { precision: 14, scale: 2 }).notNull().default("0"), // Current treasury balance (USDC)
  totalDeposits: decimal("total_deposits", { precision: 14, scale: 2 }).notNull().default("0"), // Lifetime deposits
  totalWithdrawals: decimal("total_withdrawals", { precision: 14, scale: 2 }).notNull().default("0"), // Lifetime withdrawals (well purchases)
  revenueAllocationPercent: integer("revenue_allocation_percent").notNull().default(90), // % of revenue to treasury (90%)
  nextAcquisitionTarget: decimal("next_acquisition_target", { precision: 14, scale: 2 }), // Target amount for next well
  nextAcquisitionName: text("next_acquisition_name"), // Name of next well to acquire
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Treasury transactions - all deposits and withdrawals
export const treasuryTransactions = pgTable("treasury_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transactionType: varchar("transaction_type", { enum: ["deposit", "withdrawal"] }).notNull(),
  amount: decimal("amount", { precision: 14, scale: 2 }).notNull(),
  sourceType: varchar("source_type", { enum: ["token_purchase", "well_acquisition", "manual"] }).notNull(),
  sourceId: varchar("source_id"), // Reference to token purchase ID or acquisition ID
  blockchainTxHash: varchar("blockchain_tx_hash"), // Solana transaction signature (testnet/mainnet)
  description: text("description"),
  balanceAfter: decimal("balance_after", { precision: 14, scale: 2 }).notNull(), // Treasury balance after this transaction
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_treasury_tx_type_date").on(table.transactionType, table.createdAt),
]);

// Well acquisitions purchased with treasury funds
export const wellAcquisitions = pgTable("well_acquisitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wellName: text("well_name").notNull(),
  wellLocation: text("well_location").notNull(),
  purchasePrice: decimal("purchase_price", { precision: 14, scale: 2 }).notNull(),
  flowRateGpm: integer("flow_rate_gpm").notNull(), // Gallons per minute
  acquisitionDate: timestamp("acquisition_date").notNull(),
  description: text("description"), // Additional details about the well
  coordinates: text("coordinates"), // GPS coordinates
  notes: text("notes"), // Internal admin notes
  status: varchar("status", { enum: ["pending", "acquired", "operational", "decommissioned"] }).notNull().default("acquired"),
  wellId: varchar("well_id").references(() => wells.id), // Link to wells table if registered in system
  createdBy: varchar("created_by").references(() => users.id), // Admin who recorded the acquisition
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_well_acquisitions_date").on(table.acquisitionDate),
]);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  wells: many(wells),
  tokens: many(tokens),
  votes: many(votes),
  redemptions: many(redemptions),
  referralsMade: many(referrals, { relationName: "referrer" }),
  referralsReceived: many(referrals, { relationName: "referred" }),
}));

export const wellsRelations = relations(wells, ({ one, many }) => ({
  owner: one(users, {
    fields: [wells.ownerId],
    references: [users.id],
  }),
  votes: many(votes),
  earnings: many(wellEarnings),
  withdrawals: many(withdrawals),
  qualityTests: many(qualityTests),
  testingSchedules: many(testingSchedules),
  qualityAlerts: many(qualityAlerts),
}));

export const tokensRelations = relations(tokens, ({ one }) => ({
  holder: one(users, {
    fields: [tokens.holderId],
    references: [users.id],
  }),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  well: one(wells, {
    fields: [votes.wellId],
    references: [wells.id],
  }),
  voter: one(users, {
    fields: [votes.voterId],
    references: [users.id],
  }),
}));

export const redemptionsRelations = relations(redemptions, ({ one }) => ({
  user: one(users, {
    fields: [redemptions.userId],
    references: [users.id],
  }),
  well: one(wells, {
    fields: [redemptions.wellId],
    references: [wells.id],
  }),
  partner: one(partnerLocations, {
    fields: [redemptions.partnerId],
    references: [partnerLocations.id],
  }),
}));

export const partnerLocationsRelations = relations(partnerLocations, ({ many }) => ({
  redemptions: many(redemptions),
}));

export const distributionBatchesRelations = relations(distributionBatches, ({ one, many }) => ({
  tokenPurchase: one(tokens, {
    fields: [distributionBatches.tokenPurchaseId],
    references: [tokens.id],
  }),
  earnings: many(wellEarnings),
}));

export const wellEarningsRelations = relations(wellEarnings, ({ one }) => ({
  batch: one(distributionBatches, {
    fields: [wellEarnings.batchId],
    references: [distributionBatches.id],
  }),
  well: one(wells, {
    fields: [wellEarnings.wellId],
    references: [wells.id],
  }),
}));

export const withdrawalsRelations = relations(withdrawals, ({ one }) => ({
  well: one(wells, {
    fields: [withdrawals.wellId],
    references: [wells.id],
  }),
  user: one(users, {
    fields: [withdrawals.userId],
    references: [users.id],
  }),
}));

export const redemptionPayoutsRelations = relations(redemptionPayouts, ({ one }) => ({
  redemption: one(redemptions, {
    fields: [redemptionPayouts.redemptionId],
    references: [redemptions.id],
  }),
  well: one(wells, {
    fields: [redemptionPayouts.wellId],
    references: [wells.id],
  }),
  wellOwner: one(users, {
    fields: [redemptionPayouts.wellOwnerId],
    references: [users.id],
  }),
}));

export const qualityTestsRelations = relations(qualityTests, ({ one }) => ({
  well: one(wells, {
    fields: [qualityTests.wellId],
    references: [wells.id],
  }),
  verifier: one(users, {
    fields: [qualityTests.verifiedBy],
    references: [users.id],
  }),
}));

export const testingSchedulesRelations = relations(testingSchedules, ({ one }) => ({
  well: one(wells, {
    fields: [testingSchedules.wellId],
    references: [wells.id],
  }),
}));

export const qualityAlertsRelations = relations(qualityAlerts, ({ one }) => ({
  well: one(wells, {
    fields: [qualityAlerts.wellId],
    references: [wells.id],
  }),
  test: one(qualityTests, {
    fields: [qualityAlerts.testId],
    references: [qualityTests.id],
  }),
  resolver: one(users, {
    fields: [qualityAlerts.resolvedBy],
    references: [users.id],
  }),
}));

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
    relationName: "referrer",
  }),
  referredUser: one(users, {
    fields: [referrals.referredUserId],
    references: [users.id],
    relationName: "referred",
  }),
  referredWell: one(wells, {
    fields: [referrals.referredWellId],
    references: [wells.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  stripeCustomerId: true,
  stripeSubscriptionId: true,
}).extend({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertWellSchema = createInsertSchema(wells).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isVerified: true,
  tokensIssued: true,
  dailyEarnings: true,
});

export const updateWellSchema = z.object({
  name: z.string().optional(),
  location: z.string().optional(),
  coordinates: z.string().optional(),
  description: z.string().optional(),
  flowRateGpm: z.number().int().positive().optional(),
  establishmentYear: z.number().int().optional(),
  qualityGrade: z.enum(["excellent", "good", "fair", "poor"]).optional(),
  phLevel: z.number().optional(),
  totalHardness: z.number().int().optional(),
  chlorineLevel: z.number().optional(),
  ironLevel: z.number().optional(),
});

export const insertTokenSchema = createInsertSchema(tokens).omit({
  id: true,
  createdAt: true,
  purchaseDate: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertRedemptionSchema = createInsertSchema(redemptions).omit({
  id: true,
  createdAt: true,
  redemptionDate: true,
  gallonsReceived: true, // Computed on server
}).refine(
  (data) => data.wellId || data.partnerId,
  {
    message: "Must specify either wellId or partnerId for redemption location",
  }
);

export const insertPartnerLocationSchema = createInsertSchema(partnerLocations).omit({
  id: true,
  createdAt: true,
});

export const insertDistributionBatchSchema = createInsertSchema(distributionBatches).omit({
  id: true,
  createdAt: true,
  distributionDate: true,
});

export const insertWellEarningSchema = createInsertSchema(wellEarnings).omit({
  id: true,
  createdAt: true,
});

export const insertWithdrawalSchema = createInsertSchema(withdrawals).omit({
  id: true,
  createdAt: true,
  requestDate: true,
  completedDate: true,
});

export const insertRedemptionPayoutSchema = createInsertSchema(redemptionPayouts).omit({
  id: true,
  createdAt: true,
  completedDate: true,
});

export const insertReservePoolSchema = createInsertSchema(reservePool).omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertQualityTestSchema = createInsertSchema(qualityTests).omit({
  id: true,
  createdAt: true,
  verifiedBy: true,
  verifiedAt: true,
  overallGrade: true,
  epaCompliant: true,
  whoCompliant: true,
}).extend({
  testDate: z.coerce.date(),
  phLevel: z.number().nullable().optional(),
  totalHardness: z.number().nullable().optional(),
  chlorineLevel: z.number().nullable().optional(),
  ironLevel: z.number().nullable().optional(),
  bacteriaCount: z.number().int().nullable().optional(),
  nitrateLevel: z.number().nullable().optional(),
  leadLevel: z.number().nullable().optional(),
  arsenicLevel: z.number().nullable().optional(),
  tdsLevel: z.number().int().nullable().optional(),
  turbidity: z.number().nullable().optional(),
});

export const insertTestingScheduleSchema = createInsertSchema(testingSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQualityAlertSchema = createInsertSchema(qualityAlerts).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
  resolvedBy: true,
});

export const insertMetricsWindowSchema = createInsertSchema(metricsWindows).omit({
  id: true,
  createdAt: true,
});

export const insertDailyMintLimitSchema = createInsertSchema(dailyMintLimits).omit({
  id: true,
  createdAt: true,
});

export const insertPriceChangeLimitSchema = createInsertSchema(priceChangeLimits).omit({
  id: true,
  createdAt: true,
});

export const insertOracleFeedSchema = createInsertSchema(oracleFeeds).omit({
  id: true,
  createdAt: true,
});

export const insertReserveSnapshotSchema = createInsertSchema(reserveSnapshots).omit({
  id: true,
  createdAt: true,
});

export const insertMintQueueSchema = createInsertSchema(mintQueue).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const insertCircuitBreakerEventSchema = createInsertSchema(circuitBreakerEvents).omit({
  id: true,
  createdAt: true,
});

export const insertWellDocumentSchema = createInsertSchema(wellDocuments).omit({
  id: true,
  uploadedAt: true,
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
  verifiedAt: true,
  rewardedAt: true,
});

export const insertAtmApiKeySchema = createInsertSchema(atmApiKeys).omit({
  id: true,
  createdAt: true,
  lastUsedAt: true,
});

export const insertTreasuryConfigSchema = createInsertSchema(treasuryConfig).omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertTreasuryTransactionSchema = createInsertSchema(treasuryTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertWellAcquisitionSchema = createInsertSchema(wellAcquisitions).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertWell = z.infer<typeof insertWellSchema>;
export type UpdateWell = z.infer<typeof updateWellSchema>;
export type Well = typeof wells.$inferSelect;
export type InsertToken = z.infer<typeof insertTokenSchema>;
export type Token = typeof tokens.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;
export type InsertRedemption = z.infer<typeof insertRedemptionSchema>;
export type Redemption = typeof redemptions.$inferSelect;
export type InsertPartnerLocation = z.infer<typeof insertPartnerLocationSchema>;
export type PartnerLocation = typeof partnerLocations.$inferSelect;
export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertDistributionBatch = z.infer<typeof insertDistributionBatchSchema>;
export type DistributionBatch = typeof distributionBatches.$inferSelect;
export type InsertWellEarning = z.infer<typeof insertWellEarningSchema>;
export type WellEarning = typeof wellEarnings.$inferSelect;
export type InsertWithdrawal = z.infer<typeof insertWithdrawalSchema>;
export type Withdrawal = typeof withdrawals.$inferSelect;
export type InsertRedemptionPayout = z.infer<typeof insertRedemptionPayoutSchema>;
export type RedemptionPayout = typeof redemptionPayouts.$inferSelect;
export type InsertReservePool = z.infer<typeof insertReservePoolSchema>;
export type ReservePool = typeof reservePool.$inferSelect;
export type InsertQualityTest = z.infer<typeof insertQualityTestSchema>;
export type QualityTest = typeof qualityTests.$inferSelect;
export type InsertTestingSchedule = z.infer<typeof insertTestingScheduleSchema>;
export type TestingSchedule = typeof testingSchedules.$inferSelect;
export type InsertQualityAlert = z.infer<typeof insertQualityAlertSchema>;
export type QualityAlert = typeof qualityAlerts.$inferSelect;
export type InsertMetricsWindow = z.infer<typeof insertMetricsWindowSchema>;
export type MetricsWindow = typeof metricsWindows.$inferSelect;
export type InsertDailyMintLimit = z.infer<typeof insertDailyMintLimitSchema>;
export type DailyMintLimit = typeof dailyMintLimits.$inferSelect;
export type InsertPriceChangeLimit = z.infer<typeof insertPriceChangeLimitSchema>;
export type PriceChangeLimit = typeof priceChangeLimits.$inferSelect;
export type InsertOracleFeed = z.infer<typeof insertOracleFeedSchema>;
export type OracleFeed = typeof oracleFeeds.$inferSelect;
export type InsertReserveSnapshot = z.infer<typeof insertReserveSnapshotSchema>;
export type ReserveSnapshot = typeof reserveSnapshots.$inferSelect;
export type InsertMintQueue = z.infer<typeof insertMintQueueSchema>;
export type MintQueue = typeof mintQueue.$inferSelect;
export type InsertCircuitBreakerEvent = z.infer<typeof insertCircuitBreakerEventSchema>;
export type CircuitBreakerEvent = typeof circuitBreakerEvents.$inferSelect;
export type InsertWellDocument = z.infer<typeof insertWellDocumentSchema>;
export type WellDocument = typeof wellDocuments.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertAtmApiKey = z.infer<typeof insertAtmApiKeySchema>;
export type AtmApiKey = typeof atmApiKeys.$inferSelect;
export type InsertTreasuryConfig = z.infer<typeof insertTreasuryConfigSchema>;
export type TreasuryConfig = typeof treasuryConfig.$inferSelect;
export type InsertTreasuryTransaction = z.infer<typeof insertTreasuryTransactionSchema>;
export type TreasuryTransaction = typeof treasuryTransactions.$inferSelect;
export type InsertWellAcquisition = z.infer<typeof insertWellAcquisitionSchema>;
export type WellAcquisition = typeof wellAcquisitions.$inferSelect;

// API Response Types
export type NetworkAnalytics = {
  totalWells: number;
  tokenHolders: number;
  dailyRedemptions: number;
  totalNetworkGpm: number;
  currentPrice: number;
  activeRedemptionSites: number;
  tokenVolume24h: number;
  priceChange24h: number;
  wellGrowthMonth: number;
  holderGrowth: number;
  redemptionGrowthDaily: number;
  totalSupply: number;
};
