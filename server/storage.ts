import {
  users,
  wells,
  tokens,
  votes,
  redemptions,
  partnerLocations,
  priceHistory,
  distributionBatches,
  wellEarnings,
  withdrawals,
  redemptionPayouts,
  reservePool,
  qualityTests,
  testingSchedules,
  qualityAlerts,
  metricsWindows,
  dailyMintLimits,
  priceChangeLimits,
  oracleFeeds,
  reserveSnapshots,
  mintQueue,
  circuitBreakerEvents,
  wellDocuments,
  referrals,
  atmApiKeys,
  treasuryConfig,
  treasuryTransactions,
  wellAcquisitions,
  type User,
  type UpsertUser,
  type InsertUser,
  type Well,
  type InsertWell,
  type Token,
  type InsertToken,
  type Vote,
  type InsertVote,
  type Redemption,
  type InsertRedemption,
  type PartnerLocation,
  type InsertPartnerLocation,
  type PriceHistory,
  type DistributionBatch,
  type InsertDistributionBatch,
  type WellEarning,
  type InsertWellEarning,
  type Withdrawal,
  type InsertWithdrawal,
  type RedemptionPayout,
  type InsertRedemptionPayout,
  type ReservePool,
  type InsertReservePool,
  type QualityTest,
  type InsertQualityTest,
  type TestingSchedule,
  type InsertTestingSchedule,
  type QualityAlert,
  type InsertQualityAlert,
  type MetricsWindow,
  type InsertMetricsWindow,
  type DailyMintLimit,
  type InsertDailyMintLimit,
  type PriceChangeLimit,
  type InsertPriceChangeLimit,
  type OracleFeed,
  type InsertOracleFeed,
  type ReserveSnapshot,
  type InsertReserveSnapshot,
  type MintQueue,
  type InsertMintQueue,
  type CircuitBreakerEvent,
  type InsertCircuitBreakerEvent,
  type WellDocument,
  type InsertWellDocument,
  type Referral,
  type InsertReferral,
  type AtmApiKey,
  type InsertAtmApiKey,
  type TreasuryConfig,
  type InsertTreasuryConfig,
  type TreasuryTransaction,
  type InsertTreasuryTransaction,
  type WellAcquisition,
  type InsertWellAcquisition,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sum, and, gte, lte, lt, sql, inArray } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

export interface IStorage {
  // Session store
  sessionStore: session.Store;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  
  // Well operations
  createWell(well: InsertWell): Promise<Well>;
  getWell(id: string): Promise<Well | undefined>;
  getWellsByOwner(ownerId: string): Promise<Well[]>;
  getUnverifiedWells(): Promise<Well[]>;
  verifyWell(wellId: string): Promise<Well>;
  updateWellTokens(wellId: string, tokens: number, earnings: string): Promise<Well>;
  
  // Token operations
  createTokenPurchase(token: InsertToken): Promise<Token>;
  getUserTokens(userId: string): Promise<Token[]>;
  getUserTokenBalance(userId: string): Promise<number>;
  getTotalTokenHolders(): Promise<number>;
  getTotalSupply(): Promise<number>;
  getTokenByPaymentIntent(paymentIntentId: string): Promise<Token | undefined>;
  getRedemptionByUserId(userId: string, limit?: number): Promise<Redemption | undefined>;
  
  // Voting operations
  createVote(vote: InsertVote): Promise<Vote>;
  getWellVotes(wellId: string): Promise<Vote[]>;
  hasUserVoted(wellId: string, userId: string): Promise<boolean>;
  
  // Redemption operations
  getDailyRedemptions(): Promise<number>;
  getUserRedemptions(userId: string, limit?: number): Promise<Redemption[]>;
  getWellOwnerRedemptions(wellOwnerId: string, status?: string, redemptionType?: string): Promise<Redemption[]>;
  confirmRedemption(redemptionId: string, pickupDate?: Date): Promise<Redemption>;
  declineRedemption(redemptionId: string): Promise<Redemption>;
  fulfillRedemption(redemptionId: string): Promise<Redemption>;
  shipDeliveryRedemption(redemptionId: string, trackingNumber: string, shippingCarrier: string, estimatedDeliveryDate?: Date): Promise<Redemption>;
  
  // Analytics operations
  getNetworkStats(): Promise<{
    totalWells: number;
    tokenHolders: number;
    dailyRedemptions: number;
    totalNetworkGpm: number;
  }>;
  getCurrentTokenPrice(): Promise<number>;
  savePriceHistory(price: number, networkWells: number, tokenHolders: number, dailyRedemptions: number, networkGpm?: number): Promise<void>;
  getPriceHistory(days: number): Promise<PriceHistory[]>;
  
  // Extended analytics
  getActiveRedemptionSites(): Promise<number>;
  get24hTokenVolume(): Promise<number>;
  getPriceChange24h(): Promise<number>;
  getWellGrowthThisMonth(): Promise<number>;
  getTokenHolderGrowth(): Promise<number>;
  getRedemptionGrowthDaily(): Promise<number>;
  
  // TWMA operations (anti-manipulation pricing)
  updateMetricsTWMA(): Promise<void>;
  getRedemptionsTWMA(): Promise<number>;
  
  // Earnings distribution operations
  createDistributionBatch(batch: InsertDistributionBatch): Promise<DistributionBatch>;
  createWellEarning(earning: InsertWellEarning): Promise<WellEarning>;
  getWellRedemptions30Days(wellId: string): Promise<number>;
  getAllActiveWells(): Promise<Well[]>;
  getWellEarnings(wellId: string): Promise<WellEarning[]>;
  getWellTotalEarnings(wellId: string): Promise<string>;
  
  // Withdrawal operations
  createWithdrawal(withdrawal: InsertWithdrawal): Promise<Withdrawal>;
  getWellWithdrawals(wellId: string): Promise<Withdrawal[]>;
  updateWithdrawalStatus(withdrawalId: string, status: string, stripePayoutId?: string, failureReason?: string): Promise<Withdrawal>;
  
  // Redemption payout operations
  calculate15MinTWAP(): Promise<number>;
  createRedemptionPayout(payout: InsertRedemptionPayout): Promise<RedemptionPayout>;
  getWellOwnerPayouts(wellOwnerId: string): Promise<RedemptionPayout[]>;
  getPendingPayouts(): Promise<RedemptionPayout[]>;
  updatePayoutStatus(payoutId: string, status: string, stripePayoutId?: string, failureReason?: string): Promise<RedemptionPayout>;
  
  // Reserve pool operations
  getOrCreateReservePool(): Promise<ReservePool>;
  updateReservePool(usdcBalance: string, pendingObligations: string, inflow?: string, outflow?: string): Promise<ReservePool>;
  getReservePoolBalance(): Promise<{ usdcBalance: string; pendingObligations: string; availableBalance: string }>;
  
  // Quality test operations
  createQualityTest(test: InsertQualityTest): Promise<QualityTest>;
  getWellQualityTests(wellId: string, limit?: number): Promise<QualityTest[]>;
  getQualityTest(testId: string): Promise<QualityTest | undefined>;
  getLatestQualityTest(wellId: string): Promise<QualityTest | undefined>;
  
  // Testing schedule operations
  createTestingSchedule(schedule: InsertTestingSchedule): Promise<TestingSchedule>;
  getWellTestingSchedules(wellId: string): Promise<TestingSchedule[]>;
  updateTestingScheduleNextDate(scheduleId: string, nextDate: Date): Promise<TestingSchedule>;
  
  // Quality alert operations
  createQualityAlert(alert: InsertQualityAlert): Promise<QualityAlert>;
  getWellQualityAlerts(wellId: string): Promise<QualityAlert[]>;
  getActiveQualityAlerts(wellId: string): Promise<QualityAlert[]>;
  resolveQualityAlert(alertId: string, resolvedBy: string, actionTaken: string): Promise<QualityAlert>;
  
  // Well profile operations
  getWellProfile(wellId: string): Promise<{
    well: Well;
    latestTest: QualityTest | null;
    testHistory: QualityTest[];
    schedules: TestingSchedule[];
    alerts: QualityAlert[];
  } | undefined>;
  getAllWells(): Promise<Well[]>;
  
  // Well document operations
  createWellDocument(document: InsertWellDocument): Promise<WellDocument>;
  getWellDocument(documentId: string): Promise<WellDocument | undefined>;
  getWellDocuments(wellId: string): Promise<WellDocument[]>;
  deleteWellDocument(documentId: string): Promise<void>;
  
  // Referral operations
  generateReferralCode(userId: string): Promise<string>;
  getReferralCodeByUserId(userId: string): Promise<string | null>;
  getUserByReferralCode(referralCode: string): Promise<User | undefined>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  getUserReferrals(userId: string): Promise<Referral[]>;
  updateReferralStatus(referralId: string, status: string): Promise<Referral>;
  awardReferralTokens(referralId: string): Promise<void>;
  
  // ATM API Key operations
  createAtmApiKey(apiKey: InsertAtmApiKey): Promise<AtmApiKey>;
  getAtmApiKeyByKey(apiKey: string): Promise<AtmApiKey | undefined>;
  updateAtmApiKeyLastUsed(apiKey: string): Promise<void>;
  
  // Treasury operations
  getTreasuryConfig(): Promise<TreasuryConfig>;
  createTreasuryDeposit(amount: number, sourceType: string, sourceId: string, description?: string): Promise<TreasuryTransaction>;
  createWellAcquisition(acquisition: InsertWellAcquisition): Promise<WellAcquisition>;
  getTreasuryTransactions(limit?: number): Promise<TreasuryTransaction[]>;
  getWellAcquisitions(): Promise<WellAcquisition[]>;
  updateTreasuryTarget(target: number, wellName: string): Promise<TreasuryConfig>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: false,
      ttl: 7 * 24 * 60 * 60, // 7 days in seconds
      tableName: "sessions",
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Well operations
  async createWell(wellData: InsertWell): Promise<Well> {
    const [well] = await db.insert(wells).values(wellData).returning();
    return well;
  }

  async getWell(id: string): Promise<Well | undefined> {
    const [well] = await db.select().from(wells).where(eq(wells.id, id));
    return well;
  }

  async getWellsByOwner(ownerId: string): Promise<Well[]> {
    return await db.select().from(wells).where(eq(wells.ownerId, ownerId));
  }

  async getUnverifiedWells(): Promise<Well[]> {
    return await db.select().from(wells).where(eq(wells.isVerified, false));
  }

  async getVerifiedWells(): Promise<Well[]> {
    return await db.select().from(wells).where(eq(wells.isVerified, true));
  }

  async verifyWell(wellId: string): Promise<Well> {
    const [well] = await db
      .update(wells)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(eq(wells.id, wellId))
      .returning();
    return well;
  }

  async updateWellTokens(wellId: string, tokenCount: number, earnings: string): Promise<Well> {
    const [well] = await db
      .update(wells)
      .set({
        tokensIssued: tokenCount,
        dailyEarnings: earnings,
        updatedAt: new Date(),
      })
      .where(eq(wells.id, wellId))
      .returning();
    return well;
  }

  async updateWell(wellId: string, wellData: Partial<Well>): Promise<Well> {
    const [well] = await db
      .update(wells)
      .set({
        ...wellData,
        updatedAt: new Date(),
      })
      .where(eq(wells.id, wellId))
      .returning();
    return well;
  }

  // Token operations
  async createTokenPurchase(tokenData: InsertToken): Promise<Token> {
    try {
      const [token] = await db.insert(tokens).values(tokenData).returning();
      return token;
    } catch (error: any) {
      // Handle unique constraint violation for duplicate payment intent IDs
      if (error.code === '23505' && error.constraint === 'tokens_payment_intent_id_unique') {
        throw new Error('Payment intent has already been processed');
      }
      throw error;
    }
  }

  async getTokenByPaymentIntent(paymentIntentId: string): Promise<Token | undefined> {
    const [token] = await db.select().from(tokens).where(eq(tokens.paymentIntentId, paymentIntentId));
    return token;
  }

  async getTokenByBlockchainTx(signature: string): Promise<Token | undefined> {
    const [token] = await db.select().from(tokens).where(eq(tokens.blockchainTxId, signature));
    return token;
  }

  async getUserTokens(userId: string): Promise<Token[]> {
    return await db.select().from(tokens).where(eq(tokens.holderId, userId));
  }

  async getUserTokenBalance(userId: string): Promise<number> {
    // Calculate current balance as purchases minus redemptions
    const [purchases] = await db
      .select({ total: sum(tokens.amount) })
      .from(tokens)
      .where(eq(tokens.holderId, userId));
    
    const [redeemed] = await db
      .select({ total: sum(redemptions.tokensRedeemed) })
      .from(redemptions)
      .where(eq(redemptions.userId, userId));
    
    const purchasedAmount = Number(purchases?.total || 0);
    const redeemedAmount = Number(redeemed?.total || 0);
    
    return Math.max(0, purchasedAmount - redeemedAmount);
  }

  async getTotalTokenHolders(): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(sql`(SELECT DISTINCT holder_id FROM ${tokens}) as unique_holders`);
    return result[0]?.count || 0;
  }

  async getTotalSupply(): Promise<number> {
    // Calculate total supply as mints (purchases) minus burns (redemptions)
    // This matches blockchain deflationary model: supply shrinks with usage
    const [mints] = await db
      .select({ total: sum(tokens.amount) })
      .from(tokens);
    
    const [burns] = await db
      .select({ total: sum(redemptions.tokensRedeemed) })
      .from(redemptions);
    
    const totalMinted = Number(mints?.total || 0);
    const totalBurned = Number(burns?.total || 0);
    
    return Math.max(0, totalMinted - totalBurned);
  }

  // Voting operations
  async createVote(voteData: InsertVote): Promise<Vote> {
    try {
      const [vote] = await db.insert(votes).values(voteData).returning();
      return vote;
    } catch (error: any) {
      // Handle unique constraint violation for duplicate votes
      if (error.code === '23505' && error.constraint === 'unique_vote_per_well') {
        throw new Error('User has already voted on this well');
      }
      throw error;
    }
  }

  async getWellVotes(wellId: string): Promise<Vote[]> {
    return await db.select().from(votes).where(eq(votes.wellId, wellId));
  }

  async hasUserVoted(wellId: string, userId: string): Promise<boolean> {
    const result = await db
      .select({ count: count() })
      .from(votes)
      .where(and(eq(votes.wellId, wellId), eq(votes.voterId, userId)));
    return result[0]?.count > 0;
  }

  // Redemption operations
  async createRedemptionTransaction(data: {
    userId: string;
    tokensRedeemed: number;
    wellId?: string;
    partnerId?: string;
    blockchainTxId?: string;
    redemptionCode?: string;
  }): Promise<Redemption> {
    return await db.transaction(async (tx) => {
      // Acquire per-user advisory lock to prevent concurrent redemptions
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${data.userId}))`);
      
      // Calculate current balance within transaction context
      const [purchases] = await tx
        .select({ total: sum(tokens.amount) })
        .from(tokens)
        .where(eq(tokens.holderId, data.userId));
      
      const [redeemed] = await tx
        .select({ total: sum(redemptions.tokensRedeemed) })
        .from(redemptions)
        .where(eq(redemptions.userId, data.userId));
      
      const purchasedAmount = Number(purchases?.total || 0);
      const redeemedAmount = Number(redeemed?.total || 0);
      const currentBalance = Math.max(0, purchasedAmount - redeemedAmount);
      
      if (currentBalance < data.tokensRedeemed) {
        throw new Error("Insufficient token balance");
      }
      
      // Validate redemption location within transaction
      let locationName = "Unknown Location";
      
      if (data.wellId) {
        const [well] = await tx.select().from(wells).where(eq(wells.id, data.wellId));
        if (!well || !well.isVerified) {
          throw new Error("Invalid or unverified well for redemption");
        }
        locationName = well.location;
      } else if (data.partnerId) {
        const [partner] = await tx.select().from(partnerLocations).where(eq(partnerLocations.id, data.partnerId));
        if (!partner || !partner.isActive) {
          throw new Error("Invalid or inactive partner location");
        }
        locationName = partner.name;
      }
      
      // Calculate redemption value (G69 owns the well, so 100% to platform)
      // Use 15-min TWAP for reference price
      const twapPrice = await this.calculate15MinTWAP();
      const redemptionValue = data.tokensRedeemed * twapPrice;
      const wellOwnerAmount = 0; // G69 owns the well
      const platformFee = redemptionValue; // 100% to platform (G69)
      
      // Create redemption record with revenue split
      const redemptionData: typeof redemptions.$inferInsert = {
        userId: data.userId,
        locationName,
        wellId: data.wellId,
        partnerId: data.partnerId,
        tokensRedeemed: data.tokensRedeemed,
        gallonsReceived: data.tokensRedeemed / 128, // 128 tokens = 1 gallon (1 token = 1 oz)
        wellOwnerAmount: wellOwnerAmount.toFixed(4),
        platformFee: platformFee.toFixed(4),
        blockchainTxId: data.blockchainTxId,
        redemptionCode: data.redemptionCode,
      };
      
      const [redemption] = await tx.insert(redemptions).values(redemptionData).returning();
      
      // Create redemption payout record if this is a well redemption
      if (data.wellId) {
        const [well] = await tx.select().from(wells).where(eq(wells.id, data.wellId));
        
        if (well) {
          // Calculate T+1 settlement date
          const settlementDate = new Date();
          settlementDate.setDate(settlementDate.getDate() + 1);
          
          // Create payout record
          const payoutData: typeof redemptionPayouts.$inferInsert = {
            redemptionId: redemption.id,
            wellId: data.wellId,
            wellOwnerId: well.ownerId,
            tokensRedeemed: data.tokensRedeemed,
            referencePrice: twapPrice.toFixed(6),
            wellOwnerAmount: wellOwnerAmount.toFixed(4),
            platformFee: platformFee.toFixed(4),
            usdPayoutAmount: wellOwnerAmount.toFixed(2), // Round to cents for USD
            paymentStatus: "pending",
            settlementMethod: "bank_transfer",
            settlementDate,
          };
          
          await tx.insert(redemptionPayouts).values(payoutData);
          
          // Update reserve pool with new pending obligation
          const pool = await this.getOrCreateReservePool();
          const newPendingObligations = (Number(pool.pendingObligations) + wellOwnerAmount).toFixed(6);
          
          await this.updateReservePool(
            pool.usdcBalance,
            newPendingObligations
          );
        }
      }
      
      return redemption;
    });
  }

  async getDailyRedemptions(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const result = await db
      .select({ count: count() })
      .from(redemptions)
      .where(gte(redemptions.redemptionDate, today));
    return result[0]?.count || 0;
  }

  async getUserRedemptions(userId: string, limit: number = 10): Promise<Redemption[]> {
    return await db
      .select()
      .from(redemptions)
      .where(eq(redemptions.userId, userId))
      .orderBy(desc(redemptions.redemptionDate))
      .limit(limit);
  }

  async getRedemptionByUserId(userId: string, limit: number = 1): Promise<Redemption | undefined> {
    const redemptions = await this.getUserRedemptions(userId, limit);
    return redemptions[0];
  }

  async getWellOwnerRedemptions(wellOwnerId: string, status?: string, redemptionType?: string): Promise<Redemption[]> {
    const userWells = await this.getWellsByOwner(wellOwnerId);
    const wellIds = userWells.map(w => w.id);
    
    if (wellIds.length === 0) return [];
    
    const conditions = [inArray(redemptions.wellId, wellIds)];
    if (status) {
      conditions.push(eq(redemptions.status, status));
    }
    if (redemptionType) {
      conditions.push(eq(redemptions.redemptionType, redemptionType));
    }
    
    return await db
      .select()
      .from(redemptions)
      .where(and(...conditions))
      .orderBy(desc(redemptions.redemptionDate));
  }

  async confirmRedemption(redemptionId: string, pickupDate?: Date): Promise<Redemption> {
    const [redemption] = await db
      .update(redemptions)
      .set({
        status: "confirmed",
        confirmationTimestamp: new Date(),
        pickupDate: pickupDate || null,
      })
      .where(eq(redemptions.id, redemptionId))
      .returning();
    
    return redemption;
  }

  async declineRedemption(redemptionId: string): Promise<Redemption> {
    return await db.transaction(async (tx) => {
      const [redemption] = await tx
        .select()
        .from(redemptions)
        .where(eq(redemptions.id, redemptionId));
      
      if (!redemption) {
        throw new Error("Redemption not found");
      }
      
      const [updatedRedemption] = await tx
        .update(redemptions)
        .set({ status: "cancelled" })
        .where(eq(redemptions.id, redemptionId))
        .returning();
      
      const refundAmount = redemption.tokensRedeemed;
      const refundPrice = Number(redemption.wellOwnerAmount || 0) + Number(redemption.platformFee || 0);
      
      await tx.insert(tokens).values({
        holderId: redemption.userId,
        amount: refundAmount,
        purchasePrice: (refundPrice / refundAmount).toFixed(4),
        paymentMethod: "simulation",
      });
      
      return updatedRedemption;
    });
  }

  async fulfillRedemption(redemptionId: string): Promise<Redemption> {
    const [redemption] = await db
      .update(redemptions)
      .set({
        status: "fulfilled",
        fulfillmentTimestamp: new Date(),
      })
      .where(eq(redemptions.id, redemptionId))
      .returning();
    
    return redemption;
  }

  async shipDeliveryRedemption(redemptionId: string, trackingNumber: string, shippingCarrier: string, estimatedDeliveryDate?: Date): Promise<Redemption> {
    const [redemption] = await db
      .update(redemptions)
      .set({
        deliveryStatus: "shipped",
        trackingNumber,
        shippingCarrier,
        estimatedDeliveryDate: estimatedDeliveryDate || null,
      })
      .where(eq(redemptions.id, redemptionId))
      .returning();
    
    return redemption;
  }

  async getActiveRedemptionSites(): Promise<number> {
    const [wellCount] = await db.select({ count: count() }).from(wells).where(eq(wells.isVerified, true));
    const [partnerCount] = await db.select({ count: count() }).from(partnerLocations).where(eq(partnerLocations.isActive, true));
    return (wellCount?.count || 0) + (partnerCount?.count || 0);
  }

  async get24hTokenVolume(): Promise<number> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [result] = await db
      .select({ total: sum(tokens.amount) })
      .from(tokens)
      .where(gte(tokens.createdAt, twentyFourHoursAgo));
    
    const tokensPurchased = Number(result?.total || 0);
    const currentPrice = await this.getCurrentTokenPrice();
    return tokensPurchased * currentPrice;
  }

  async getPriceChange24h(): Promise<number> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [yesterdayPrice] = await db
      .select({ price: priceHistory.price })
      .from(priceHistory)
      .where(lte(priceHistory.createdAt, twentyFourHoursAgo))
      .orderBy(desc(priceHistory.createdAt))
      .limit(1);
    
    const currentPrice = await this.getCurrentTokenPrice();
    const oldPrice = Number(yesterdayPrice?.price || currentPrice);
    
    if (oldPrice === 0) return 0;
    return ((currentPrice - oldPrice) / oldPrice) * 100;
  }

  async getWellGrowthThisMonth(): Promise<number> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [result] = await db
      .select({ count: count() })
      .from(wells)
      .where(and(eq(wells.isVerified, true), gte(wells.createdAt, thirtyDaysAgo)));
    return result?.count || 0;
  }

  async getTokenHolderGrowth(): Promise<number> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [oldHolders] = await db
      .select({ holders: sql<number>`COUNT(DISTINCT holder_id)` })
      .from(tokens)
      .where(lte(tokens.createdAt, sevenDaysAgo));
    
    const currentHolders = await this.getTotalTokenHolders();
    const oldCount = Number(oldHolders?.holders || 0);
    
    if (oldCount === 0) return 0;
    return ((currentHolders - oldCount) / oldCount) * 100;
  }

  async getRedemptionGrowthDaily(): Promise<number> {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    
    const [todayRedemptions] = await db
      .select({ count: count() })
      .from(redemptions)
      .where(gte(redemptions.redemptionDate, yesterday));
    
    const [yesterdayRedemptions] = await db
      .select({ count: count() })
      .from(redemptions)
      .where(and(gte(redemptions.redemptionDate, twoDaysAgo), lt(redemptions.redemptionDate, yesterday)));
    
    const todayCount = todayRedemptions?.count || 0;
    const yesterdayCount = yesterdayRedemptions?.count || 0;
    
    if (yesterdayCount === 0) return todayCount > 0 ? 100 : 0;
    return ((todayCount - yesterdayCount) / yesterdayCount) * 100;
  }

  // TWMA operations (anti-manipulation pricing)
  async updateMetricsTWMA(): Promise<void> {
    const now = new Date();
    const windowStart = new Date(now.getTime() - 60 * 60 * 1000); // 1 hour window
    const decayFactor = 0.9; // Lambda for exponential weighting (24h effective window)
    
    // Get current spot values
    const dailyRedemptions = await this.getDailyRedemptions();
    const totalWells = (await db.select({ count: count() }).from(wells).where(eq(wells.isVerified, true)))[0]?.count || 0;
    const tokenHolders = await this.getTotalTokenHolders();
    
    // Update redemptions TWMA
    const [latestRedemptionMetric] = await db
      .select()
      .from(metricsWindows)
      .where(eq(metricsWindows.metricType, "redemptions"))
      .orderBy(desc(metricsWindows.windowEnd))
      .limit(1);
    
    const redemptionTwma = latestRedemptionMetric
      ? (1 - decayFactor) * dailyRedemptions + decayFactor * latestRedemptionMetric.twmaValue
      : dailyRedemptions;
    
    await db.insert(metricsWindows).values({
      metricType: "redemptions",
      windowStart,
      windowEnd: now,
      rawValue: dailyRedemptions,
      twmaValue: redemptionTwma,
      decayFactor,
    });
    
    // Update wells TWMA
    const [latestWellsMetric] = await db
      .select()
      .from(metricsWindows)
      .where(eq(metricsWindows.metricType, "wells"))
      .orderBy(desc(metricsWindows.windowEnd))
      .limit(1);
    
    const wellsTwma = latestWellsMetric
      ? (1 - decayFactor) * totalWells + decayFactor * latestWellsMetric.twmaValue
      : totalWells;
    
    await db.insert(metricsWindows).values({
      metricType: "wells",
      windowStart,
      windowEnd: now,
      rawValue: totalWells,
      twmaValue: wellsTwma,
      decayFactor,
    });
    
    // Update holders TWMA
    const [latestHoldersMetric] = await db
      .select()
      .from(metricsWindows)
      .where(eq(metricsWindows.metricType, "holders"))
      .orderBy(desc(metricsWindows.windowEnd))
      .limit(1);
    
    const holdersTwma = latestHoldersMetric
      ? (1 - decayFactor) * tokenHolders + decayFactor * latestHoldersMetric.twmaValue
      : tokenHolders;
    
    await db.insert(metricsWindows).values({
      metricType: "holders",
      windowStart,
      windowEnd: now,
      rawValue: tokenHolders,
      twmaValue: holdersTwma,
      decayFactor,
    });
  }
  
  async getRedemptionsTWMA(): Promise<number> {
    const [latestMetric] = await db
      .select()
      .from(metricsWindows)
      .where(eq(metricsWindows.metricType, "redemptions"))
      .orderBy(desc(metricsWindows.windowEnd))
      .limit(1);
    
    // If no TWMA data exists yet, fall back to spot value
    if (!latestMetric) {
      return await this.getDailyRedemptions();
    }
    
    return latestMetric.twmaValue;
  }

  // Partner location operations
  async createPartnerLocation(partnerData: InsertPartnerLocation): Promise<PartnerLocation> {
    const [partner] = await db.insert(partnerLocations).values(partnerData).returning();
    return partner;
  }

  async getActivePartnerLocations(): Promise<PartnerLocation[]> {
    return await db.select().from(partnerLocations).where(eq(partnerLocations.isActive, true));
  }

  async getPartnerLocation(id: string): Promise<PartnerLocation | undefined> {
    const [partner] = await db.select().from(partnerLocations).where(eq(partnerLocations.id, id));
    return partner;
  }

  // Seed partner locations if they don't exist
  async seedPartnerLocations(): Promise<void> {
    const existingPartners = await this.getActivePartnerLocations();
    if (existingPartners.length === 0) {
      const partnerData = [
        {
          name: "Fresh Market Co-op",
          address: "123 Market St, Colebrook, NH",
          distance: "2.3 miles",
          hours: "6 AM - 10 PM",
        },
        {
          name: "Mountain View Cafe",
          address: "456 Mountain Rd, Colebrook, NH",
          distance: "4.1 miles",
          hours: "7 AM - 8 PM",
        },
      ];
      
      for (const partner of partnerData) {
        await this.createPartnerLocation(partner);
      }
    }
  }

  // Analytics operations
  async getNetworkStats(): Promise<{
    totalWells: number;
    tokenHolders: number;
    dailyRedemptions: number;
    totalNetworkGpm: number;
  }> {
    const [wellCount] = await db.select({ count: count() }).from(wells).where(eq(wells.isVerified, true));
    const [gpmSum] = await db.select({ total: sum(wells.flowRateGpm) }).from(wells).where(eq(wells.isVerified, true));
    
    const tokenHolders = await this.getTotalTokenHolders();
    const dailyRedemptions = await this.getDailyRedemptions();

    return {
      totalWells: wellCount?.count || 0,
      tokenHolders,
      dailyRedemptions,
      totalNetworkGpm: Number(gpmSum?.total || 0),
    };
  }

  async getCurrentTokenPrice(): Promise<number> {
    // Update TWMA metrics before calculating price (anti-manipulation)
    await this.updateMetricsTWMA();
    
    const stats = await this.getNetworkStats();
    
    // Capacity-based tokenomics targeting premium artesian water market positioning
    const basePrice = 0.00249; // $0.00249 per token baseline - prepayment discount vs. retail ($0.50/gal = $0.0039/oz)
    
    // MULTIPLIERS - Natural limits + strategic caps for security:
    
    // 1. Network capacity multiplier: UNCAPPED - Log-based on total GPM (measures actual water supply capacity)
    // Switched from well count to GPM to reflect real physical throughput
    // Uncapped because GPM is a real physical constraint that can't be gamed
    const alphNetworkMultiplier = 1 + (Math.log(stats.totalNetworkGpm + 1) * 0.015); // α=0.015
    
    // 2. Redemption multiplier: LINEAR GROWTH - High redemptions = working utility, drives price toward premium water ceiling
    // Changed from logarithmic to linear because redemptions represent real demand for premium water utility
    // At 10M redemptions: 11× multiplier → ~$0.009/oz (near premium artesian water ceiling)
    const redemptionValue = await this.getRedemptionsTWMA(); // Time-weighted moving average (decay=0.9, 24h effective window)
    const betaRedemptionMultiplier = 1 + (redemptionValue * 0.000001); // β=0.000001 - Calibrated to stay within $0.005-$0.01/oz ceiling
    
    // 3. ANTI-SYBIL: Holder multiplier uses sqrt PLUS CAP to prevent wallet-splitting attacks
    // SECURITY CRITICAL: Cap prevents attacker from splitting tokens across millions of wallets to inflate price
    const gammaHolderMultiplier = Math.min(
      1 + (Math.sqrt(stats.tokenHolders) * 0.005), // γ=0.005, sqrt prevents sybil attacks
      1.25 // Hard cap at 25% boost - prevents 100M wallet attack (would be 51× without cap)
    );
    
    const currentPrice = basePrice * alphNetworkMultiplier * betaRedemptionMultiplier * gammaHolderMultiplier;
    
    // Market ceiling: Premium artesian water arbitrage ($0.005-$0.01/oz)
    // Natural ceiling from market forces: buyers switch to direct retail water when token price exceeds retail costs
    // Anchored floor from physical redemption utility (subject to reserves, participating wells, jurisdictional availability)
    // Circuit breaker monitors DEX price divergence (>3% for >15min triggers throttle)
    return currentPrice;
  }

  async savePriceHistory(price: number, networkWells: number, tokenHolders: number, dailyRedemptions: number, networkGpm?: number): Promise<void> {
    const stats = networkGpm !== undefined ? { networkGpm } : await this.getNetworkStats();
    await db.insert(priceHistory).values({
      price: price.toString(),
      networkWells,
      networkGpm: networkGpm ?? stats.totalNetworkGpm,
      tokenHolders,
      dailyRedemptions,
    });
  }

  async getPriceHistory(days: number): Promise<PriceHistory[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return await db
      .select()
      .from(priceHistory)
      .where(gte(priceHistory.createdAt, cutoffDate))
      .orderBy(desc(priceHistory.createdAt));
  }

  // Earnings distribution operations
  async createDistributionBatch(batchData: InsertDistributionBatch): Promise<DistributionBatch> {
    const [batch] = await db.insert(distributionBatches).values(batchData).returning();
    return batch;
  }

  async createWellEarning(earningData: InsertWellEarning): Promise<WellEarning> {
    const [earning] = await db.insert(wellEarnings).values(earningData).returning();
    return earning;
  }

  async getWellRedemptions30Days(wellId: string): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30);
    
    const [result] = await db
      .select({ count: count() })
      .from(redemptions)
      .where(and(
        eq(redemptions.wellId, wellId),
        gte(redemptions.redemptionDate, cutoffDate)
      ));
    
    return result?.count || 0;
  }

  async getAllActiveWells(): Promise<Well[]> {
    return await db.select().from(wells).where(eq(wells.isVerified, true));
  }

  async getWellEarnings(wellId: string): Promise<WellEarning[]> {
    return await db
      .select()
      .from(wellEarnings)
      .where(eq(wellEarnings.wellId, wellId))
      .orderBy(desc(wellEarnings.createdAt));
  }

  async getWellTotalEarnings(wellId: string): Promise<string> {
    const [result] = await db
      .select({ total: sum(wellEarnings.amount) })
      .from(wellEarnings)
      .where(eq(wellEarnings.wellId, wellId));
    
    return result?.total || "0";
  }

  // Withdrawal operations
  async createWithdrawal(withdrawalData: InsertWithdrawal): Promise<Withdrawal> {
    const [withdrawal] = await db.insert(withdrawals).values(withdrawalData).returning();
    return withdrawal;
  }

  async getWellWithdrawals(wellId: string): Promise<Withdrawal[]> {
    return await db
      .select()
      .from(withdrawals)
      .where(eq(withdrawals.wellId, wellId))
      .orderBy(desc(withdrawals.requestDate));
  }

  async updateWithdrawalStatus(
    withdrawalId: string, 
    status: string, 
    stripePayoutId?: string,
    failureReason?: string
  ): Promise<Withdrawal> {
    const updateData: any = {
      status,
    };
    
    if (stripePayoutId) {
      updateData.stripePayoutId = stripePayoutId;
    }
    
    if (status === 'completed') {
      updateData.completedDate = new Date();
    }
    
    if (failureReason) {
      updateData.failureReason = failureReason;
    }
    
    const [withdrawal] = await db
      .update(withdrawals)
      .set(updateData)
      .where(eq(withdrawals.id, withdrawalId))
      .returning();
    
    return withdrawal;
  }

  // Redemption payout operations
  async calculate15MinTWAP(): Promise<number> {
    // Get price history from last 15 minutes
    const fifteenMinutesAgo = new Date();
    fifteenMinutesAgo.setMinutes(fifteenMinutesAgo.getMinutes() - 15);
    
    const prices = await db
      .select()
      .from(priceHistory)
      .where(gte(priceHistory.createdAt, fifteenMinutesAgo))
      .orderBy(desc(priceHistory.createdAt));
    
    if (prices.length === 0) {
      // Fallback to current price if no recent history
      return await this.getCurrentTokenPrice();
    }
    
    // Calculate time-weighted average price
    let totalWeightedPrice = 0;
    let totalWeight = 0;
    
    for (let i = 0; i < prices.length; i++) {
      const currentPrice = prices[i];
      if (!currentPrice || !currentPrice.createdAt) continue;
      
      const price = Number(currentPrice.price);
      const timestamp = currentPrice.createdAt.getTime();
      
      // Weight by time duration (use next timestamp or current time)
      const nextPrice = prices[i + 1];
      const nextTimestamp = (nextPrice && nextPrice.createdAt)
        ? nextPrice.createdAt.getTime() 
        : fifteenMinutesAgo.getTime();
      
      const duration = timestamp - nextTimestamp;
      totalWeightedPrice += price * duration;
      totalWeight += duration;
    }
    
    const firstPrice = prices[0];
    return totalWeight > 0 ? totalWeightedPrice / totalWeight : (firstPrice ? Number(firstPrice.price) : 0);
  }

  async createRedemptionPayout(payoutData: InsertRedemptionPayout): Promise<RedemptionPayout> {
    const [payout] = await db.insert(redemptionPayouts).values(payoutData).returning();
    return payout;
  }

  async getWellOwnerPayouts(wellOwnerId: string): Promise<RedemptionPayout[]> {
    return await db
      .select()
      .from(redemptionPayouts)
      .where(eq(redemptionPayouts.wellOwnerId, wellOwnerId))
      .orderBy(desc(redemptionPayouts.createdAt));
  }

  async getPendingPayouts(): Promise<RedemptionPayout[]> {
    return await db
      .select()
      .from(redemptionPayouts)
      .where(eq(redemptionPayouts.paymentStatus, "pending"))
      .orderBy(desc(redemptionPayouts.createdAt));
  }

  async updatePayoutStatus(
    payoutId: string, 
    status: string, 
    stripePayoutId?: string,
    failureReason?: string
  ): Promise<RedemptionPayout> {
    const updateData: any = {
      paymentStatus: status,
    };
    
    if (stripePayoutId) {
      updateData.stripePayoutId = stripePayoutId;
    }
    
    if (status === 'completed') {
      updateData.completedDate = new Date();
    }
    
    if (failureReason) {
      updateData.failureReason = failureReason;
    }
    
    const [payout] = await db
      .update(redemptionPayouts)
      .set(updateData)
      .where(eq(redemptionPayouts.id, payoutId))
      .returning();
    
    return payout;
  }

  // Reserve pool operations
  async getOrCreateReservePool(): Promise<ReservePool> {
    const pools = await db.select().from(reservePool).limit(1);
    
    if (pools.length > 0) {
      return pools[0];
    }
    
    // Create initial reserve pool
    const [pool] = await db.insert(reservePool).values({
      usdcBalance: "0",
      pendingObligations: "0",
      totalInflows: "0",
      totalOutflows: "0",
    }).returning();
    
    return pool;
  }

  async updateReservePool(
    usdcBalance: string,
    pendingObligations: string,
    inflow?: string,
    outflow?: string
  ): Promise<ReservePool> {
    const pool = await this.getOrCreateReservePool();
    
    const updateData: any = {
      usdcBalance,
      pendingObligations,
      lastUpdated: new Date(),
    };
    
    if (inflow) {
      updateData.totalInflows = (Number(pool.totalInflows) + Number(inflow)).toFixed(6);
    }
    
    if (outflow) {
      updateData.totalOutflows = (Number(pool.totalOutflows) + Number(outflow)).toFixed(6);
    }
    
    const [updated] = await db
      .update(reservePool)
      .set(updateData)
      .where(eq(reservePool.id, pool.id))
      .returning();
    
    return updated;
  }

  async getReservePoolBalance(): Promise<{ usdcBalance: string; pendingObligations: string; availableBalance: string }> {
    const pool = await this.getOrCreateReservePool();
    const available = (Number(pool.usdcBalance) - Number(pool.pendingObligations)).toFixed(6);
    
    return {
      usdcBalance: pool.usdcBalance,
      pendingObligations: pool.pendingObligations,
      availableBalance: available,
    };
  }

  // Quality test operations
  async createQualityTest(testData: InsertQualityTest): Promise<QualityTest> {
    const [test] = await db.insert(qualityTests).values(testData).returning();
    return test;
  }

  async getWellQualityTests(wellId: string, limit: number = 10): Promise<QualityTest[]> {
    return await db
      .select()
      .from(qualityTests)
      .where(eq(qualityTests.wellId, wellId))
      .orderBy(desc(qualityTests.testDate))
      .limit(limit);
  }

  async getQualityTest(testId: string): Promise<QualityTest | undefined> {
    const results = await db
      .select()
      .from(qualityTests)
      .where(eq(qualityTests.id, testId))
      .limit(1);
    return results[0];
  }

  async getLatestQualityTest(wellId: string): Promise<QualityTest | undefined> {
    const results = await db
      .select()
      .from(qualityTests)
      .where(eq(qualityTests.wellId, wellId))
      .orderBy(desc(qualityTests.testDate))
      .limit(1);
    return results[0];
  }

  // Testing schedule operations
  async createTestingSchedule(scheduleData: InsertTestingSchedule): Promise<TestingSchedule> {
    const [schedule] = await db.insert(testingSchedules).values(scheduleData).returning();
    return schedule;
  }

  async getWellTestingSchedules(wellId: string): Promise<TestingSchedule[]> {
    return await db
      .select()
      .from(testingSchedules)
      .where(and(
        eq(testingSchedules.wellId, wellId),
        eq(testingSchedules.isActive, true)
      ))
      .orderBy(testingSchedules.nextTestDate);
  }

  async updateTestingScheduleNextDate(scheduleId: string, nextDate: Date): Promise<TestingSchedule> {
    const [schedule] = await db
      .update(testingSchedules)
      .set({ nextTestDate: nextDate, updatedAt: new Date() })
      .where(eq(testingSchedules.id, scheduleId))
      .returning();
    return schedule;
  }

  // Quality alert operations
  async createQualityAlert(alertData: InsertQualityAlert): Promise<QualityAlert> {
    const [alert] = await db.insert(qualityAlerts).values(alertData).returning();
    return alert;
  }

  async getWellQualityAlerts(wellId: string): Promise<QualityAlert[]> {
    return await db
      .select()
      .from(qualityAlerts)
      .where(eq(qualityAlerts.wellId, wellId))
      .orderBy(desc(qualityAlerts.createdAt));
  }

  async getActiveQualityAlerts(wellId: string): Promise<QualityAlert[]> {
    return await db
      .select()
      .from(qualityAlerts)
      .where(and(
        eq(qualityAlerts.wellId, wellId),
        sql`${qualityAlerts.resolvedAt} IS NULL`
      ))
      .orderBy(desc(qualityAlerts.createdAt));
  }

  async resolveQualityAlert(alertId: string, resolvedBy: string, actionTaken: string): Promise<QualityAlert> {
    const [alert] = await db
      .update(qualityAlerts)
      .set({
        resolvedAt: new Date(),
        resolvedBy,
        actionTaken,
      })
      .where(eq(qualityAlerts.id, alertId))
      .returning();
    return alert;
  }

  // Well profile operations
  async getWellProfile(wellId: string): Promise<{
    well: Well;
    latestTest: QualityTest | null;
    testHistory: QualityTest[];
    schedules: TestingSchedule[];
    alerts: QualityAlert[];
  } | undefined> {
    const well = await this.getWell(wellId);
    if (!well) {
      return undefined;
    }

    const latestTest = await this.getLatestQualityTest(wellId);
    const testHistory = await this.getWellQualityTests(wellId, 10);
    const schedules = await this.getWellTestingSchedules(wellId);
    const alerts = await this.getWellQualityAlerts(wellId);

    return {
      well,
      latestTest: latestTest || null,
      testHistory,
      schedules,
      alerts,
    };
  }

  async getAllWells(): Promise<Well[]> {
    return await db
      .select()
      .from(wells)
      .orderBy(desc(wells.createdAt));
  }

  // Well document operations
  async createWellDocument(documentData: InsertWellDocument): Promise<WellDocument> {
    const [document] = await db.insert(wellDocuments).values(documentData).returning();
    return document;
  }

  async getWellDocument(documentId: string): Promise<WellDocument | undefined> {
    const [document] = await db
      .select()
      .from(wellDocuments)
      .where(eq(wellDocuments.id, documentId));
    return document;
  }

  async getWellDocuments(wellId: string): Promise<WellDocument[]> {
    return await db
      .select()
      .from(wellDocuments)
      .where(eq(wellDocuments.wellId, wellId))
      .orderBy(desc(wellDocuments.uploadedAt));
  }

  async deleteWellDocument(documentId: string): Promise<void> {
    await db.delete(wellDocuments).where(eq(wellDocuments.id, documentId));
  }

  // Referral operations
  async generateReferralCode(userId: string): Promise<string> {
    // Generate a unique referral code (6 characters alphanumeric)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Check if code already exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, code));
    
    if (existing.length > 0) {
      // Recursively generate a new code if collision
      return this.generateReferralCode(userId);
    }
    
    // Update user with referral code
    await db
      .update(users)
      .set({ referralCode: code })
      .where(eq(users.id, userId));
    
    return code;
  }

  async getReferralCodeByUserId(userId: string): Promise<string | null> {
    const [user] = await db
      .select({ referralCode: users.referralCode })
      .from(users)
      .where(eq(users.id, userId));
    
    return user?.referralCode || null;
  }

  async getUserByReferralCode(referralCode: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, referralCode));
    
    return user;
  }

  async createReferral(referralData: InsertReferral): Promise<Referral> {
    const [referral] = await db.insert(referrals).values(referralData).returning();
    return referral;
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async updateReferralStatus(referralId: string, status: string): Promise<Referral> {
    const updateData: any = { status };
    
    if (status === 'verified') {
      updateData.verifiedAt = new Date();
    } else if (status === 'rewarded') {
      updateData.rewardedAt = new Date();
    }
    
    const [referral] = await db
      .update(referrals)
      .set(updateData)
      .where(eq(referrals.id, referralId))
      .returning();
    
    return referral;
  }

  async getPendingReferralByUserId(userId: string): Promise<Referral | undefined> {
    const allReferrals = await db
      .select()
      .from(referrals)
      .where(eq(referrals.referredUserId, userId));
    
    return allReferrals.find(r => r.status === 'pending');
  }

  async updateReferralWithWellId(referralId: string, wellId: string): Promise<void> {
    await db
      .update(referrals)
      .set({ referredWellId: wellId })
      .where(eq(referrals.id, referralId));
  }

  async awardReferralTokens(referralId: string): Promise<void> {
    // Get referral details
    const [referral] = await db
      .select()
      .from(referrals)
      .where(eq(referrals.id, referralId));
    
    if (!referral || referral.status === 'rewarded') {
      return; // Already rewarded or doesn't exist
    }
    
    // Create token record for referrer (100k tokens)
    const currentPrice = await this.getCurrentTokenPrice();
    await db.insert(tokens).values({
      holderId: referral.referrerId,
      amount: referral.tokensAwarded || 100000,
      purchasePrice: currentPrice.toString(),
      platformFee: '0', // No fee for referral rewards
      paymentMethod: 'simulation',
      blockchainTxId: `ref-reward-${referralId}`,
    });
    
    // Update referral status to rewarded
    await this.updateReferralStatus(referralId, 'rewarded');
  }
  
  // ATM API Key operations
  async createAtmApiKey(apiKeyData: InsertAtmApiKey): Promise<AtmApiKey> {
    const [apiKey] = await db.insert(atmApiKeys).values(apiKeyData).returning();
    return apiKey;
  }
  
  async getAtmApiKeyByKey(apiKey: string): Promise<AtmApiKey | undefined> {
    const [key] = await db
      .select()
      .from(atmApiKeys)
      .where(and(
        eq(atmApiKeys.apiKey, apiKey),
        eq(atmApiKeys.isActive, true)
      ));
    return key;
  }
  
  async updateAtmApiKeyLastUsed(apiKey: string): Promise<void> {
    await db
      .update(atmApiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(atmApiKeys.apiKey, apiKey));
  }
  
  // Treasury operations
  async getTreasuryConfig(): Promise<TreasuryConfig> {
    const [config] = await db.select().from(treasuryConfig).limit(1);
    if (!config) {
      throw new Error('Treasury config not found');
    }
    return config;
  }
  
  async createTreasuryDeposit(
    amount: number,
    sourceType: string,
    sourceId: string,
    description?: string
  ): Promise<TreasuryTransaction> {
    // Atomic transaction with row-level locking to prevent concurrent corruption
    return await db.transaction(async (tx) => {
      // Lock the treasury config row and atomically update balance
      const [config] = await tx
        .update(treasuryConfig)
        .set({
          currentBalance: sql`CAST(current_balance AS NUMERIC) + ${amount.toFixed(2)}`,
          totalDeposits: sql`CAST(total_deposits AS NUMERIC) + ${amount.toFixed(2)}`,
          lastUpdated: new Date(),
        })
        .returning();
      
      if (!config) {
        throw new Error('Treasury config not found');
      }
      
      // Create transaction record with the new balance
      const [transaction] = await tx.insert(treasuryTransactions).values({
        transactionType: 'deposit',
        amount: amount.toFixed(2),
        sourceType: sourceType as any,
        sourceId,
        description,
        balanceAfter: config.currentBalance,
      }).returning();
      
      return transaction;
    });
  }
  
  async createWellAcquisition(acquisitionData: InsertWellAcquisition): Promise<WellAcquisition> {
    // Atomic transaction with balance check in UPDATE WHERE clause to prevent overdraft
    return await db.transaction(async (tx) => {
      const purchasePrice = parseFloat(acquisitionData.purchasePrice as string);
      
      // Create acquisition record first
      const [acquisition] = await tx.insert(wellAcquisitions).values(acquisitionData).returning();
      
      // Atomically update balance with concurrent-safe overdraft protection
      // The WHERE clause ensures update only succeeds if sufficient funds exist
      const [config] = await tx
        .update(treasuryConfig)
        .set({
          currentBalance: sql`CAST(current_balance AS NUMERIC) - ${purchasePrice.toFixed(2)}`,
          totalWithdrawals: sql`CAST(total_withdrawals AS NUMERIC) + ${purchasePrice.toFixed(2)}`,
          lastUpdated: new Date(),
        })
        .where(sql`CAST(current_balance AS NUMERIC) >= ${purchasePrice.toFixed(2)}`)
        .returning();
      
      // If no row returned, insufficient funds (WHERE clause failed)
      if (!config) {
        throw new Error('Insufficient treasury funds for acquisition');
      }
      
      // Create withdrawal transaction with the new balance
      await tx.insert(treasuryTransactions).values({
        transactionType: 'withdrawal',
        amount: purchasePrice.toFixed(2),
        sourceType: 'well_acquisition',
        sourceId: acquisition.id,
        description: `Well acquisition: ${acquisitionData.wellName}`,
        balanceAfter: config.currentBalance,
      });
      
      return acquisition;
    });
  }
  
  async getTreasuryTransactions(limit: number = 50): Promise<TreasuryTransaction[]> {
    return db
      .select()
      .from(treasuryTransactions)
      .orderBy(desc(treasuryTransactions.createdAt))
      .limit(limit);
  }
  
  async getWellAcquisitions(): Promise<WellAcquisition[]> {
    return db
      .select()
      .from(wellAcquisitions)
      .orderBy(desc(wellAcquisitions.acquisitionDate));
  }
  
  async updateTreasuryTarget(target: number, wellName: string): Promise<TreasuryConfig> {
    const config = await this.getTreasuryConfig();
    
    const [updated] = await db
      .update(treasuryConfig)
      .set({
        nextAcquisitionTarget: target.toFixed(2),
        nextAcquisitionName: wellName,
        lastUpdated: new Date(),
      })
      .where(eq(treasuryConfig.id, config.id))
      .returning();
    
    return updated;
  }
}

export const storage = new DatabaseStorage();
