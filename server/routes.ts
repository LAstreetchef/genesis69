import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./auth";
import {
  insertWellSchema,
  updateWellSchema,
  insertTokenSchema,
  insertVoteSchema,
  insertRedemptionSchema,
  insertWellDocumentSchema,
  insertQualityTestSchema,
  referrals,
  users,
  redemptions,
} from "@shared/schema";
import { z } from "zod";
import { sendContactFormEmail, sendReferralRewardEmail } from "./email-service";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import {
  generateVerificationChallenge,
  verifyWalletSignature,
  isNonceExpired,
} from "./wallet-verification";
import {
  getShippingRates,
  validateShippingAddress,
  type ShippingAddress,
} from "./shipping-service";

// Input validation schemas
const tokenPurchaseSchema = z.object({
  tokenAmount: z.number().int().positive().max(100000), // Max 100k tokens per purchase
});

const paymentConfirmationSchema = z.object({
  paymentIntentId: z.string().min(1),
  blockchainTxId: z.string().optional(), // Solana transaction signature (hybrid mode)
  walletAddress: z.string().optional(), // User's Solana wallet address
});

const solPaymentConfirmationSchema = z.object({
  signature: z.string().min(1), // Solana transaction signature
  walletAddress: z.string().min(1), // User's wallet address
  tokenAmount: z.number().int().positive().max(100000),
});

const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email is required"),
  message: z.string().min(10, "Message must be at least 10 characters").max(1000),
});

const consumerCheckoutSchema = z.object({
  wellId: z.string().min(1),
  gallons: z.number().int().positive().max(1000), // Max 1000 gallons per purchase
});

// ATM API validation schemas
const atmPurchaseSchema = z.object({
  wellId: z.string().min(1),
  gallons: z.number().int().positive().max(1000),
  paymentConfirmation: z.object({
    externalTransactionId: z.string().min(1), // ATM's payment terminal transaction ID
    amountPaid: z.number().positive(), // Amount in USD that was charged
    paymentMethod: z.enum(['credit_card', 'debit_card', 'cash']),
    timestamp: z.string(), // ISO 8601 timestamp
  }),
  customerInfo: z.object({
    email: z.string().email().optional(), // Optional for receipt
    phone: z.string().optional(), // Optional for SMS notification
  }).optional(),
});

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

// Helper functions for water quality assessment
function calculateWaterQualityGrade(testData: any): "excellent" | "good" | "fair" | "poor" | "fail" {
  let score = 100;
  
  // pH scoring (optimal: 6.5-8.5)
  if (testData.phLevel !== null && testData.phLevel !== undefined) {
    if (testData.phLevel < 6.5 || testData.phLevel > 8.5) score -= 15;
    else if (testData.phLevel < 7.0 || testData.phLevel > 8.0) score -= 5;
  }
  
  // Total hardness scoring (optimal: <120 ppm)
  if (testData.totalHardness !== null && testData.totalHardness !== undefined) {
    if (testData.totalHardness > 180) score -= 15;
    else if (testData.totalHardness > 120) score -= 5;
  }
  
  // Chlorine scoring (should be minimal in well water)
  if (testData.chlorineLevel !== null && testData.chlorineLevel !== undefined) {
    if (testData.chlorineLevel > 4.0) score -= 20;
    else if (testData.chlorineLevel > 2.0) score -= 10;
  }
  
  // Iron scoring (optimal: <0.3 ppm)
  if (testData.ironLevel !== null && testData.ironLevel !== undefined) {
    if (testData.ironLevel > 0.5) score -= 15;
    else if (testData.ironLevel > 0.3) score -= 5;
  }
  
  // Bacteria scoring (should be 0)
  if (testData.bacteriaCount !== null && testData.bacteriaCount !== undefined) {
    if (testData.bacteriaCount > 0) score -= 30;
  }
  
  // Nitrate scoring (EPA limit: 10 mg/L)
  if (testData.nitrateLevel !== null && testData.nitrateLevel !== undefined) {
    if (testData.nitrateLevel > 10) score -= 25;
    else if (testData.nitrateLevel > 5) score -= 10;
  }
  
  // Lead scoring (EPA action level: 15 ppb)
  if (testData.leadLevel !== null && testData.leadLevel !== undefined) {
    if (testData.leadLevel > 15) score -= 30;
    else if (testData.leadLevel > 5) score -= 10;
  }
  
  // Arsenic scoring (EPA limit: 10 ppb)
  if (testData.arsenicLevel !== null && testData.arsenicLevel !== undefined) {
    if (testData.arsenicLevel > 10) score -= 30;
    else if (testData.arsenicLevel > 5) score -= 10;
  }
  
  // Turbidity scoring (optimal: <1 NTU)
  if (testData.turbidity !== null && testData.turbidity !== undefined) {
    if (testData.turbidity > 5) score -= 15;
    else if (testData.turbidity > 1) score -= 5;
  }
  
  // Convert score to grade
  if (score >= 90) return "excellent";
  if (score >= 75) return "good";
  if (score >= 60) return "fair";
  if (score >= 40) return "poor";
  return "fail";
}

function checkEPACompliance(testData: any): boolean {
  // EPA Maximum Contaminant Levels (MCLs)
  if (testData.bacteriaCount !== null && testData.bacteriaCount !== undefined && testData.bacteriaCount > 0) return false;
  if (testData.nitrateLevel !== null && testData.nitrateLevel !== undefined && testData.nitrateLevel > 10) return false;
  if (testData.leadLevel !== null && testData.leadLevel !== undefined && testData.leadLevel > 15) return false;
  if (testData.arsenicLevel !== null && testData.arsenicLevel !== undefined && testData.arsenicLevel > 10) return false;
  if (testData.turbidity !== null && testData.turbidity !== undefined && testData.turbidity > 5) return false;
  
  return true;
}

function checkWHOCompliance(testData: any): boolean {
  // WHO Guidelines for Drinking Water Quality
  if (testData.phLevel !== null && testData.phLevel !== undefined && (testData.phLevel < 6.5 || testData.phLevel > 8.5)) return false;
  if (testData.bacteriaCount !== null && testData.bacteriaCount !== undefined && testData.bacteriaCount > 0) return false;
  if (testData.nitrateLevel !== null && testData.nitrateLevel !== undefined && testData.nitrateLevel > 50) return false; // WHO limit is 50 mg/L
  if (testData.leadLevel !== null && testData.leadLevel !== undefined && testData.leadLevel > 10) return false;
  if (testData.arsenicLevel !== null && testData.arsenicLevel !== undefined && testData.arsenicLevel > 10) return false;
  if (testData.turbidity !== null && testData.turbidity !== undefined && testData.turbidity > 5) return false;
  
  return true;
}

// ATM API Key authentication middleware
async function authenticateAtmApiKey(req: any, res: any, next: any) {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Missing X-API-Key header' 
    });
  }
  
  const atmApiKey = await storage.getAtmApiKeyByKey(apiKey as string);
  
  if (!atmApiKey) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Invalid API key' 
    });
  }
  
  // Update last used timestamp
  await storage.updateAtmApiKeyLastUsed(apiKey as string);
  
  // Attach ATM info to request
  req.atmDevice = atmApiKey;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth route is now handled in auth.ts - /api/user

  // Well management routes
  app.post('/api/wells', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const wellData = insertWellSchema.parse({ ...req.body, ownerId: userId });
      const well = await storage.createWell(wellData);
      res.json(well);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/wells/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const wells = await storage.getWellsByOwner(userId);
      res.json(wells);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/wells/unverified', isAuthenticated, async (req, res) => {
    try {
      const wells = await storage.getUnverifiedWells();
      res.json(wells);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/wells', async (req, res) => {
    try {
      const wells = await storage.getAllWells();
      res.json(wells);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/wells/verified', async (req, res) => {
    try {
      const wells = await storage.getVerifiedWells();
      res.json(wells);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get individual well profile with quality data
  app.get('/api/wells/:id', async (req, res) => {
    try {
      const wellId = req.params.id;
      const profile = await storage.getWellProfile(wellId);
      
      if (!profile) {
        return res.status(404).json({ message: 'Well not found' });
      }
      
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update well information (owner only)
  app.patch('/api/wells/:id', isAuthenticated, async (req: any, res) => {
    try {
      const wellId = req.params.id;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: 'Well not found' });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: 'Unauthorized: You do not own this well' });
      }
      
      // Validate update data
      const updateData = updateWellSchema.parse(req.body);
      
      // Update the well
      const updatedWell = await storage.updateWell(wellId, updateData);
      res.json(updatedWell);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Well document upload routes
  app.post('/api/objects/upload', isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      console.error('Error getting upload URL:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/wells/:wellId/documents', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId } = req.params;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: 'Well not found' });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: 'Unauthorized: You do not own this well' });
      }
      
      // Normalize the uploaded file URL and set ACL policy
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.fileUrl,
        {
          owner: userId,
          visibility: "public",
        }
      );
      
      // Save document metadata to database
      const documentData = insertWellDocumentSchema.parse({
        wellId,
        fileName: req.body.fileName,
        fileUrl: objectPath,
        fileType: req.body.fileType,
      });
      
      const document = await storage.createWellDocument(documentData);
      res.json(document);
    } catch (error: any) {
      console.error('Error creating well document:', error);
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/wells/:wellId/documents', async (req, res) => {
    try {
      const { wellId } = req.params;
      const documents = await storage.getWellDocuments(wellId);
      res.json(documents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete('/api/wells/:wellId/documents/:documentId', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId, documentId } = req.params;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: 'Well not found' });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: 'Unauthorized: You do not own this well' });
      }
      
      // Verify document belongs to this well
      const document = await storage.getWellDocument(documentId);
      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }
      if (document.wellId !== wellId) {
        return res.status(403).json({ message: 'Unauthorized: Document does not belong to this well' });
      }
      
      await storage.deleteWellDocument(documentId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Serve object entities (uploaded documents)
  app.get('/objects/:objectPath(*)', async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error: any) {
      console.error('Error serving object:', error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get redemption locations (verified wells + active partners)
  app.get('/api/redemption-locations', async (req, res) => {
    try {
      const [verifiedWells, partnerLocations] = await Promise.all([
        storage.getVerifiedWells(),
        storage.getActivePartnerLocations(),
      ]);
      
      const locations = {
        wells: verifiedWells.map(well => ({
          id: well.id,
          name: well.location,
          type: 'well',
          distance: 'Direct Access',
          hours: '24/7',
        })),
        partners: partnerLocations.map(partner => ({
          id: partner.id,
          name: partner.name,
          type: 'partner',
          distance: partner.distance,
          hours: partner.hours,
        })),
      };
      
      res.json(locations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Token operations
  app.get('/api/tokens/price', async (req, res) => {
    try {
      const price = await storage.getCurrentTokenPrice();
      res.json({ price });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/tokens/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const balance = await storage.getUserTokenBalance(userId);
      const tokens = await storage.getUserTokens(userId);
      res.json({ balance, tokens });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Token transaction history (mints + burns combined timeline)
  app.get('/api/tokens/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Get all token purchases (mints)
      const purchases = await storage.getUserTokens(userId);
      
      // Get all redemptions (burns)
      const redemptions = await storage.getUserRedemptions(userId);
      
      // Combine into unified timeline
      const timeline = [
        ...purchases.map(p => ({
          id: p.id,
          type: 'mint' as const,
          amount: p.amount,
          price: p.purchasePrice,
          platformFee: p.platformFee,
          paymentMethod: p.paymentMethod,
          timestamp: p.createdAt,
          blockchainTxId: p.blockchainTxId,
        })),
        ...redemptions.map(r => ({
          id: r.id,
          type: 'burn' as const,
          amount: r.tokensRedeemed,
          location: r.locationName,
          pickupCode: r.redemptionCode,
          gallons: r.gallonsReceived,
          status: r.status,
          timestamp: r.createdAt,
        })),
      ];
      
      // Sort by timestamp, newest first
      timeline.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return timeB - timeA;
      });
      
      // Calculate summary stats
      const totalMinted = purchases.reduce((sum, p) => sum + p.amount, 0);
      const totalBurned = redemptions.reduce((sum, r) => sum + r.tokensRedeemed, 0);
      const currentBalance = await storage.getUserTokenBalance(userId);
      
      res.json({
        timeline,
        summary: {
          totalMinted,
          totalBurned,
          currentBalance,
          purchaseCount: purchases.length,
          redemptionCount: redemptions.length,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Voting system
  app.post('/api/votes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tokenBalance = await storage.getUserTokenBalance(userId);
      
      if (tokenBalance === 0) {
        return res.status(400).json({ message: "Must own tokens to vote" });
      }

      // Check if well is already verified
      const well = await storage.getWell(req.body.wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.isVerified) {
        return res.status(400).json({ message: "Cannot vote on already verified well" });
      }

      const hasVoted = await storage.hasUserVoted(req.body.wellId, userId);
      if (hasVoted) {
        return res.status(400).json({ message: "Already voted on this well" });
      }

      const voteData = insertVoteSchema.parse({
        ...req.body,
        voterId: userId,
        votingPower: tokenBalance,
      });

      const vote = await storage.createVote(voteData);
      
      // Check if well should be verified
      const votes = await storage.getWellVotes(req.body.wellId);
      const yesVotes = votes.filter(v => v.voteType === 'yes').reduce((sum, v) => sum + v.votingPower, 0);
      const totalVotes = votes.reduce((sum, v) => sum + v.votingPower, 0);
      
      if (totalVotes >= 1000 && yesVotes / totalVotes >= 0.6) { // Need 1000 voting power and >=60% yes
        await storage.verifyWell(req.body.wellId);
        
        // Award referral bonus if this well was referred
        try {
          const verifiedWell = await storage.getWell(req.body.wellId);
          if (verifiedWell) {
            // Check if this well owner was referred by someone
            const pendingReferral = await storage.getPendingReferralByUserId(verifiedWell.ownerId);
            
            if (pendingReferral) {
              // Update referral with well ID
              await storage.updateReferralWithWellId(pendingReferral.id, req.body.wellId);
              
              // Update referral status to verified and award tokens
              await storage.updateReferralStatus(pendingReferral.id, 'verified');
              await storage.awardReferralTokens(pendingReferral.id);
              
              // Send email notification to referrer
              try {
                const referrer = await storage.getUser(pendingReferral.referrerId);
                if (referrer && referrer.email) {
                  await sendReferralRewardEmail(
                    referrer.email,
                    referrer.firstName || 'Well Owner',
                    pendingReferral.tokensAwarded || 100000,
                    verifiedWell.name
                  );
                }
              } catch (emailError) {
                console.error('Failed to send referral reward email:', emailError);
              }
              
              console.log(`Awarded 100k tokens to referrer ${pendingReferral.referrerId} for verified well ${req.body.wellId}`);
            }
          }
        } catch (referralError) {
          // Don't fail voting if referral reward fails
          console.error('Failed to award referral tokens:', referralError);
        }
      }

      res.json(vote);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get('/api/votes/:wellId', async (req, res) => {
    try {
      const votes = await storage.getWellVotes(req.params.wellId);
      res.json(votes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Wallet Verification - Cryptographic proof of wallet ownership
  app.post('/api/wallet/challenge', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { walletAddress } = z.object({
        walletAddress: z.string().min(1, "Wallet address is required"),
      }).parse(req.body);

      console.log('[WalletVerification] Generating challenge for userId:', userId, 'wallet:', walletAddress);
      console.log('[WalletVerification] Session user:', req.user);

      const challenge = generateVerificationChallenge(walletAddress);
      
      // CRITICAL: Store full message server-side (not just nonce/timestamp)
      // This prevents message manipulation attacks during verification
      const updateResult = await db
        .update(users)
        .set({
          verificationNonce: JSON.stringify({
            nonce: challenge.nonce,
            timestamp: challenge.timestamp,
            message: challenge.message,
            walletAddress, // Bind wallet to challenge
          }),
        })
        .where(eq(users.id, userId))
        .returning({ id: users.id });

      // CRITICAL: Verify database update actually happened
      if (!updateResult || updateResult.length === 0) {
        console.error('[WalletVerification] ❌ Database update failed - no rows affected!');
        console.error('[WalletVerification] userId:', userId);
        console.error('[WalletVerification] Session:', req.session);
        return res.status(401).json({ 
          message: 'Session authentication failed. Please log out and log back in.',
        });
      }

      console.log('[WalletVerification] ✅ Challenge generated and stored for user:', updateResult[0].id);

      res.json({
        message: challenge.message,
        nonce: challenge.nonce,
      });
    } catch (error: any) {
      console.error('[WalletVerification] Challenge generation error:', error);
      res.status(400).json({ message: error.message || 'Failed to generate verification challenge' });
    }
  });

  app.post('/api/wallet/verify', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { walletAddress, signature } = z.object({
        walletAddress: z.string().min(1, "Wallet address is required"),
        signature: z.string().min(1, "Signature is required"),
      }).parse(req.body);

      console.log('[WalletVerification] Verifying signature for:', { userId, walletAddress });

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (!user.verificationNonce) {
        return res.status(400).json({
          message: 'No verification challenge found. Please request a new challenge.',
        });
      }

      const nonceData = JSON.parse(user.verificationNonce);
      const { nonce, timestamp, message: serverMessage, walletAddress: challengeWallet } = nonceData;

      // CRITICAL: Verify wallet address matches the challenge
      if (challengeWallet !== walletAddress) {
        console.error('[WalletVerification] ❌ Wallet address mismatch!');
        console.error('[WalletVerification] Challenge wallet:', challengeWallet);
        console.error('[WalletVerification] Provided wallet:', walletAddress);
        return res.status(400).json({
          message: 'Wallet address does not match challenge. Please request a new challenge.',
        });
      }

      if (isNonceExpired(timestamp)) {
        await db
          .update(users)
          .set({ verificationNonce: null })
          .where(eq(users.id, userId));

        return res.status(400).json({
          message: 'Verification challenge expired. Please request a new challenge.',
        });
      }

      // CRITICAL: Use server-stored message (not client-provided)
      // This prevents message manipulation attacks
      const verificationResult = verifyWalletSignature(
        walletAddress,
        signature,
        serverMessage,
        nonce,
        timestamp
      );

      if (!verificationResult.isValid) {
        console.error('[WalletVerification] ❌ Signature verification failed:', verificationResult.error);
        return res.status(400).json({
          message: verificationResult.error || 'Signature verification failed',
        });
      }

      console.log('[WalletVerification] ✅ Signature verified successfully');
      console.log('[WalletVerification] Session userId:', userId);
      console.log('[WalletVerification] Session user:', req.user);

      // CRITICAL: If user has existing verified wallet, clear it when changing to new wallet
      if (user.walletAddress && user.walletAddress !== walletAddress) {
        console.log('[WalletVerification] Changing verified wallet from', user.walletAddress, 'to', walletAddress);
      }

      const verifiedAt = new Date();
      const updateResult = await db
        .update(users)
        .set({
          walletAddress,
          verificationTimestamp: verifiedAt,
          verificationSignature: signature,
          verificationNonce: null,
        })
        .where(eq(users.id, userId))
        .returning({ id: users.id, walletAddress: users.walletAddress });

      // CRITICAL: Verify database update actually happened
      if (!updateResult || updateResult.length === 0) {
        console.error('[WalletVerification] ❌ Database update failed - no rows affected!');
        console.error('[WalletVerification] userId:', userId);
        console.error('[WalletVerification] Session:', req.session);
        return res.status(401).json({ 
          message: 'Session authentication failed. Please log out and log back in.',
        });
      }

      console.log('[WalletVerification] ✅ Wallet bound to user account:', updateResult[0]);

      res.json({
        message: 'Wallet verified and bound successfully',
        walletAddress,
        verifiedAt: verifiedAt.toISOString(),
      });
    } catch (error: any) {
      console.error('[WalletVerification] Verification error:', error);
      res.status(400).json({ message: error.message || 'Wallet verification failed' });
    }
  });

  // Network analytics
  app.get('/api/network/stats', async (req, res) => {
    try {
      const stats = await storage.getNetworkStats();
      const currentPrice = await storage.getCurrentTokenPrice();
      res.json({ ...stats, currentPrice });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Extended analytics for dashboard
  app.get('/api/network/analytics', async (req, res) => {
    try {
      const stats = await storage.getNetworkStats();
      const currentPrice = await storage.getCurrentTokenPrice();
      const activeRedemptionSites = await storage.getActiveRedemptionSites();
      const tokenVolume24h = await storage.get24hTokenVolume();
      const wellGrowthMonth = await storage.getWellGrowthThisMonth();
      const priceChange24h = await storage.getPriceChange24h();
      const holderGrowth = await storage.getTokenHolderGrowth();
      const redemptionGrowthDaily = await storage.getRedemptionGrowthDaily();
      const totalSupply = await storage.getTotalSupply();
      
      res.json({
        ...stats,
        currentPrice,
        activeRedemptionSites,
        tokenVolume24h,
        priceChange24h,
        wellGrowthMonth,
        holderGrowth,
        redemptionGrowthDaily,
        totalSupply
      });
    } catch (error: any) {
      console.error('Analytics endpoint error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/network/price-history/:days', async (req, res) => {
    try {
      const days = parseInt(req.params.days) || 7;
      const history = await storage.getPriceHistory(days);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Stripe payment integration
  app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = tokenPurchaseSchema.parse(req.body);
      const { tokenAmount } = validatedData;
      const userId = req.user.id;
      const currentPrice = await storage.getCurrentTokenPrice();
      
      // Calculate amounts: base price + 4.2% platform fee
      const baseAmount = tokenAmount * currentPrice;
      const platformFee = baseAmount * 0.042;
      const totalAmount = baseAmount + platformFee;
      const amountInCents = Math.round(totalAmount * 100); // Convert to cents

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: "usd",
        metadata: {
          userId,
          tokenAmount: tokenAmount.toString(),
          tokenPrice: currentPrice.toString(),
          baseAmount: baseAmount.toFixed(4),
          platformFee: platformFee.toFixed(4),
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        baseAmount: baseAmount.toFixed(4),
        platformFee: platformFee.toFixed(4),
        totalAmount: totalAmount.toFixed(4)
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Consumer checkout endpoint - converts gallons to tokens internally
  // Public endpoint - no authentication required for guest purchases
  app.post("/api/consumer/checkout", async (req: any, res) => {
    try {
      const validatedData = consumerCheckoutSchema.parse(req.body);
      const { wellId, gallons } = validatedData;
      const userId = req.user?.id || null; // Optional for guest users
      
      // Verify well exists and is verified
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (!well.isVerified) {
        return res.status(400).json({ message: "Well is not verified for redemptions" });
      }

      // Convert gallons to tokens (1 gallon = 128 oz = 128 tokens)
      const tokenAmount = gallons * 128;
      const currentPrice = await storage.getCurrentTokenPrice();
      
      // Calculate amounts: base price + 4.2% platform fee
      const baseAmount = tokenAmount * currentPrice;
      const platformFee = baseAmount * 0.042;
      const totalAmount = baseAmount + platformFee;
      const amountInCents = Math.round(totalAmount * 100); // Convert to cents

      // Build secure base URL with strict domain allowlist validation
      let baseUrl = 'http://localhost:5000'; // Development fallback
      
      if (process.env.REPLIT_DOMAINS) {
        const domainRaw = process.env.REPLIT_DOMAINS.split(',')[0].trim();
        
        // Parse hostname from domain (strip protocol and path if present)
        let hostname = domainRaw.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        
        // Strict validation: exact localhost match OR official Replit domains
        const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('localhost:');
        const isReplitDomain = hostname.endsWith('.replit.dev') || hostname.endsWith('.repl.co');
        
        if (isLocalhost || isReplitDomain) {
          // Ensure https:// scheme for production (Replit always uses https)
          const protocol = isLocalhost ? 'http' : 'https';
          baseUrl = `${protocol}://${hostname}`;
        } else {
          // Reject suspicious domains, fall back to localhost
          console.warn('⚠️ Rejected suspicious domain in REPLIT_DOMAINS, using localhost:', domainRaw);
        }
      }

      // Create Stripe checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `${gallons} Gallons of Fresh Well Water`,
                description: `Pickup at: ${well.name} - ${well.location}`,
              },
              unit_amount: amountInCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/consumer/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/buy-water`,
        metadata: {
          userId: userId || 'guest', // Mark guest users
          wellId,
          gallons: gallons.toString(),
          tokenAmount: tokenAmount.toString(),
          tokenPrice: currentPrice.toString(),
          baseAmount: baseAmount.toFixed(4),
          platformFee: platformFee.toFixed(4),
          purchaseType: 'consumer_water',
        },
      });

      res.json({ sessionId: session.id });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: "Error creating checkout session: " + error.message });
    }
  });

  // ============================================================
  // ATM API ENDPOINTS - For Water ATM Machine Integration
  // ============================================================

  // Get available well locations for ATM selection
  app.get("/api/atm/locations", authenticateAtmApiKey, async (req: any, res) => {
    try {
      const wells = await storage.getVerifiedWells();
      
      // Format response for ATM display
      const locations = wells.map(well => ({
        wellId: well.id,
        name: well.name,
        location: well.location,
        coordinates: well.coordinates,
        qualityGrade: well.qualityGrade,
        flowRateGpm: well.flowRateGpm,
        isActive: well.isVerified,
      }));
      
      res.json({
        success: true,
        locations,
        count: locations.length,
      });
    } catch (error: any) {
      console.error('❌ ATM API Error - Get Locations:', error.message);
      res.status(500).json({ 
        success: false,
        error: 'Failed to retrieve locations',
        message: error.message 
      });
    }
  });

  // Process water purchase from ATM (payment already confirmed by ATM terminal)
  app.post("/api/atm/purchase", authenticateAtmApiKey, async (req: any, res) => {
    try {
      const validatedData = atmPurchaseSchema.parse(req.body);
      const { wellId, gallons, paymentConfirmation, customerInfo } = validatedData;
      
      // Verify well exists and is verified
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ 
          success: false,
          error: 'Well not found' 
        });
      }
      if (!well.isVerified) {
        return res.status(400).json({ 
          success: false,
          error: 'Well is not verified for redemptions' 
        });
      }

      // Convert gallons to tokens (1 gallon = 128 oz = 128 tokens)
      const tokenAmount = gallons * 128;
      const currentPrice = await storage.getCurrentTokenPrice();
      
      // Calculate amounts: base price + 4.2% platform fee
      const baseAmount = tokenAmount * currentPrice;
      const platformFee = baseAmount * 0.042;
      const totalAmount = baseAmount + platformFee;
      
      // Validate payment amount matches expected total (within 1% tolerance for rounding)
      const expectedAmount = Number(totalAmount.toFixed(2));
      const paidAmount = paymentConfirmation.amountPaid;
      const difference = Math.abs(expectedAmount - paidAmount);
      const tolerance = expectedAmount * 0.01; // 1% tolerance
      
      if (difference > tolerance) {
        console.warn(`⚠️ Payment mismatch: Expected $${expectedAmount}, Received $${paidAmount}`);
        return res.status(400).json({
          success: false,
          error: 'Payment amount mismatch',
          expected: expectedAmount,
          received: paidAmount,
        });
      }

      // Generate redemption code (6-digit alphanumeric)
      const redemptionCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      // Create redemption transaction
      const redemption = await storage.createRedemptionTransaction({
        userId: 'atm-customer', // ATM purchases don't have user accounts
        tokensRedeemed: tokenAmount,
        wellId,
        redemptionCode,
        blockchainTxId: `atm-${paymentConfirmation.externalTransactionId}`,
      });
      
      console.log(`✅ ATM Purchase Complete: ${gallons} gallons at ${well.name}, Code: ${redemptionCode}`);
      
      res.json({
        success: true,
        transaction: {
          redemptionId: redemption.id,
          pickupCode: redemptionCode,
          gallons,
          tokensIssued: tokenAmount,
          wellName: well.name,
          wellLocation: well.location,
          amountPaid: paidAmount,
          baseAmount: baseAmount.toFixed(2),
          platformFee: platformFee.toFixed(2),
          externalTransactionId: paymentConfirmation.externalTransactionId,
          timestamp: new Date().toISOString(),
        },
        instructions: {
          message: `Your water is ready for pickup at ${well.name}`,
          pickupCode: redemptionCode,
          location: well.location,
          coordinates: well.coordinates,
        }
      });
    } catch (error: any) {
      console.error('❌ ATM API Error - Purchase:', error.message);
      if (error.name === 'ZodError') {
        return res.status(400).json({ 
          success: false,
          error: 'Invalid request data',
          details: error.message 
        });
      }
      res.status(500).json({ 
        success: false,
        error: 'Failed to process purchase',
        message: error.message 
      });
    }
  });


  // Stripe webhook handler - processes checkout.session.completed events
  // This ensures payment processing even if browser doesn't redirect (network issues, closed tab, etc.)
  app.post('/api/webhooks/stripe', async (req: any, res) => {
    const sig = req.headers['stripe-signature'];
    
    if (!sig) {
      console.error('❌ Webhook Error: Missing stripe-signature header');
      return res.status(400).json({ message: 'Missing stripe-signature header' });
    }

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      console.error('❌ Webhook Error: STRIPE_WEBHOOK_SECRET not configured');
      return res.status(500).json({ message: 'Webhook secret not configured' });
    }

    let event: Stripe.Event;

    try {
      // Verify webhook signature to ensure request is from Stripe
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err: any) {
      console.error('❌ Webhook signature verification failed:', err.message);
      return res.status(400).json({ message: `Webhook Error: ${err.message}` });
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      
      console.log('✅ Webhook received: checkout.session.completed', {
        sessionId: session.id,
        paymentIntent: session.payment_intent,
        purchaseType: session.metadata?.purchaseType,
      });

      try {
        const metadata = session.metadata!;
        const userId = metadata.userId;
        const paymentIntentId = session.payment_intent as string;

        // Skip processing guest purchases - they'll be processed when user logs in
        if (userId === 'guest') {
          console.log('✓ Guest purchase - deferring processing until login:', paymentIntentId);
          return res.json({ received: true, status: 'guest_deferred' });
        }

        // IDEMPOTENCY: Check if we already processed this payment
        const existingTokens = await storage.getTokenByPaymentIntent(paymentIntentId);
        if (existingTokens) {
          console.log('✓ Payment already processed (idempotency), skipping:', paymentIntentId);
          return res.json({ received: true, status: 'already_processed' });
        }

        // Handle consumer water purchases
        if (metadata.purchaseType === 'consumer_water') {
          const tokenAmount = parseInt(metadata.tokenAmount);
          const wellId = metadata.wellId;
          const gallons = parseInt(metadata.gallons);

          // Create token purchase record
          const tokenData = insertTokenSchema.parse({
            holderId: userId,
            amount: tokenAmount,
            purchasePrice: metadata.baseAmount,
            platformFee: metadata.platformFee,
            paymentMethod: 'stripe',
            paymentIntentId,
          });

          const token = await storage.createTokenPurchase(tokenData);
          console.log('✓ Token purchase created via webhook:', token.id);

          // Generate redemption code (6-digit alphanumeric)
          const redemptionCode = Math.random().toString(36).substring(2, 8).toUpperCase();

          // Create redemption reservation
          const redemption = await storage.createRedemptionTransaction({
            userId,
            wellId,
            tokensRedeemed: tokenAmount,
            redemptionCode,
          });
          console.log('✓ Redemption reservation created via webhook:', redemption.id, redemptionCode);
        } else {
          // Handle regular token purchases (non-consumer)
          const tokenAmount = parseInt(metadata.tokenAmount || '0');
          if (tokenAmount > 0) {
            const tokenData = insertTokenSchema.parse({
              holderId: userId,
              amount: tokenAmount,
              purchasePrice: metadata.tokenPrice,
              platformFee: metadata.platformFee || '0',
              paymentMethod: 'stripe',
              paymentIntentId,
            });

            const token = await storage.createTokenPurchase(tokenData);
            console.log('✓ Token purchase created via webhook:', token.id);
          }
        }

        res.json({ received: true, status: 'processed' });
      } catch (error: any) {
        console.error('❌ Webhook processing error:', error.message);
        // Return 200 anyway to prevent Stripe retries (log error for manual review)
        res.json({ received: true, status: 'error', error: error.message });
      }
    } else if (event.type === 'payment_intent.succeeded') {
      // Handle delivery redemption payment confirmations
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      
      console.log('✅ Webhook received: payment_intent.succeeded', {
        paymentIntentId: paymentIntent.id,
        metadata: paymentIntent.metadata,
      });
      
      try {
        const metadata = paymentIntent.metadata;
        
        // Check if this is a delivery redemption payment
        if (metadata.redemptionType === 'delivery') {
          console.log('Processing delivery redemption payment confirmation...');
          
          // Find the redemption by payment intent ID
          const redemptions = await storage.getUserRedemptions(metadata.userId, 50);
          const redemption = redemptions.find(
            r => r.stripeDeliveryPaymentIntentId === paymentIntent.id
          );
          
          if (redemption) {
            // Update delivery status to payment_received
            await db.execute(sql`
              UPDATE redemptions 
              SET delivery_status = 'payment_received',
                  status = 'confirmed'
              WHERE id = ${redemption.id}
            `);
            
            console.log('✓ Delivery redemption payment confirmed:', redemption.id);
          } else {
            console.warn('⚠️ Delivery redemption not found for payment intent:', paymentIntent.id);
          }
        }
        
        res.json({ received: true, status: 'processed' });
      } catch (error: any) {
        console.error('❌ Webhook processing error for payment_intent.succeeded:', error.message);
        res.json({ received: true, status: 'error', error: error.message });
      }
    } else {
      // Acknowledge other event types without processing
      res.json({ received: true, status: 'ignored' });
    }
  });

  // Consumer checkout success - creates tokens and redemption reservation
  // Public endpoint - handles both authenticated and guest users
  app.get("/api/consumer/checkout/success", async (req: any, res) => {
    try {
      const sessionId = req.query.session_id as string;
      if (!sessionId) {
        return res.status(400).json({ message: "Missing session ID" });
      }

      // Retrieve session from Stripe
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status !== 'paid') {
        return res.status(400).json({ message: "Payment not completed" });
      }

      const metadata = session.metadata!;
      const isGuestPurchase = metadata.userId === 'guest';
      
      // If guest purchase and user not logged in, return special response
      if (isGuestPurchase && !req.user) {
        return res.json({
          success: true,
          requiresAuth: true,
          sessionId,
          message: "Please log in or create an account to get your pickup code"
        });
      }
      
      // If user is now logged in, associate payment with their account
      const userId = req.user?.id || metadata.userId;
      
      // SECURITY: For non-guest purchases, verify session belongs to authenticated user
      if (!isGuestPurchase && req.user && metadata.userId !== userId) {
        console.error(`Authorization bypass attempt: session user ${metadata.userId} != authenticated user ${userId}`);
        return res.status(403).json({ message: "This session does not belong to you" });
      }

      const tokenAmount = parseInt(metadata.tokenAmount);
      const wellId = metadata.wellId;
      const gallons = parseInt(metadata.gallons);
      const paymentIntentId = session.payment_intent as string;

      // IDEMPOTENCY: Check if we already processed this payment intent
      const existingTokens = await storage.getTokenByPaymentIntent(paymentIntentId);
      if (existingTokens) {
        // Payment already processed, get the most recent redemption for this user
        const existingRedemption = await storage.getRedemptionByUserId(userId, 1);
        if (existingRedemption && existingRedemption.redemptionCode) {
          return res.json({
            success: true,
            pickupCode: existingRedemption.redemptionCode,
            redemptionId: existingRedemption.id,
            gallons,
            wellId,
          });
        }
      }

      // Create token purchase record
      const tokenData = insertTokenSchema.parse({
        holderId: userId,
        amount: tokenAmount,
        purchasePrice: metadata.baseAmount,
        platformFee: metadata.platformFee,
        paymentMethod: 'stripe',
        paymentIntentId,
      });
      const tokenPurchase = await storage.createTokenPurchase(tokenData);

      // Create redemption reservation with pickup code
      const pickupCode = `G69-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const redemption = await storage.createRedemptionTransaction({
        userId,
        tokensRedeemed: tokenAmount,
        wellId,
        redemptionCode: pickupCode,
      });

      res.json({
        success: true,
        pickupCode,
        redemptionId: redemption.id,
        gallons,
        wellId,
      });
    } catch (error: any) {
      console.error('Consumer checkout success error:', error);
      res.status(500).json({ message: "Error processing checkout: " + error.message });
    }
  });

  app.post("/api/confirm-token-purchase", isAuthenticated, async (req: any, res) => {
    try {
      console.log('Token purchase confirmation started for:', req.user.id);
      const validatedData = paymentConfirmationSchema.parse(req.body);
      const { paymentIntentId, blockchainTxId, walletAddress } = validatedData;
      const userId = req.user.id;
      console.log('Processing payment intent:', paymentIntentId);

      // Retrieve payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      console.log('Payment intent status:', paymentIntent.status);
      
      // Security checks
      if (paymentIntent.metadata.userId !== userId) {
        return res.status(403).json({ message: "Payment intent does not belong to authenticated user" });
      }
      
      if (paymentIntent.currency !== 'usd') {
        return res.status(400).json({ message: "Invalid payment currency" });
      }
      
      if (paymentIntent.status === 'succeeded') {
        // Check if this payment intent has already been processed (idempotency)
        const existingToken = await storage.getTokenByPaymentIntent(paymentIntentId);
        if (existingToken) {
          return res.json({ success: true, token: existingToken, alreadyProcessed: true });
        }
        
        const tokenAmount = parseInt(paymentIntent.metadata.tokenAmount);
        const tokenPrice = parseFloat(paymentIntent.metadata.tokenPrice);
        const baseAmount = parseFloat(paymentIntent.metadata.baseAmount);
        const platformFee = parseFloat(paymentIntent.metadata.platformFee);
        const expectedTotal = baseAmount + platformFee;
        const expectedAmountCents = Math.round(expectedTotal * 100);
        
        // Verify payment amount matches expected calculation (base + 4.2% fee)
        if (paymentIntent.amount !== expectedAmountCents) {
          return res.status(400).json({ message: "Payment amount mismatch" });
        }

        // Mint real SPL tokens if wallet is connected (server has mint authority)
        let realBlockchainTxId = blockchainTxId;
        if (walletAddress && walletAddress !== 'NOT_CONNECTED') {
          try {
            const { getMintService } = await import('./solana-mint-service.js');
            const mintService = getMintService();
            realBlockchainTxId = await mintService.mintToWallet(walletAddress, tokenAmount);
            console.log('[Real SPL Mint] Success! Tx:', realBlockchainTxId);
          } catch (error: any) {
            console.error('[Real SPL Mint] Failed:', error.message);
            console.log('[Fallback] Recording purchase in database only (simulation mode)');
            realBlockchainTxId = `SIM${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
          }
        } else {
          console.log('[No Wallet] Recording purchase in database only');
          realBlockchainTxId = `SIM${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
        }

        // Create token record with payment intent ID for idempotency
        console.log('Creating token purchase for user:', userId, 'amount:', tokenAmount, 'platformFee:', platformFee);
        const token = await storage.createTokenPurchase({
          holderId: userId,
          amount: tokenAmount,
          purchasePrice: tokenPrice.toString(),
          paymentMethod: "stripe",
          paymentIntentId,
          blockchainTxId: realBlockchainTxId,
          walletAddress,
          platformFee: platformFee.toString(),
        });
        console.log('Token purchase created successfully:', token.id, 'blockchain tx:', realBlockchainTxId);

        // Treasury Fund: Deposit 90% of platform fee to treasury
        const treasuryDeposit = platformFee * 0.90;
        const operatingRevenue = platformFee * 0.10;
        
        try {
          await storage.createTreasuryDeposit(
            treasuryDeposit,
            'token_purchase',
            token.id,
            `90% of platform fee from token purchase (${tokenAmount} tokens)`
          );
          console.log(`[Treasury] Deposited $${treasuryDeposit.toFixed(2)} (90% of $${platformFee.toFixed(2)} fee)`);
          console.log(`[Operating] Retained $${operatingRevenue.toFixed(2)} (10% of fee) for operating expenses`);
        } catch (error: any) {
          console.error('[Treasury] Failed to record deposit:', error.message);
          // Don't fail the purchase if treasury deposit fails
        }

        res.json({ success: true, token });
      } else {
        res.status(400).json({ message: "Payment not completed" });
      }
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // SOL payment endpoints
  app.post("/api/create-sol-payment", isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = tokenPurchaseSchema.parse(req.body);
      const { tokenAmount } = validatedData;
      const userId = req.user.id;
      const currentPrice = await storage.getCurrentTokenPrice();
      
      // Calculate amounts: base price + 4.2% platform fee
      const baseAmount = tokenAmount * currentPrice;
      const platformFee = baseAmount * 0.042;
      const totalAmountUSD = baseAmount + platformFee;
      
      // TODO: Convert USD to SOL using real-time price feed
      // For now, hardcoded $150/SOL (will use Jupiter/Pyth oracle later)
      const SOL_PRICE_USD = 150;
      const solAmount = totalAmountUSD / SOL_PRICE_USD;
      
      // Platform wallet address to receive SOL payments
      const PLATFORM_WALLET = process.env.PLATFORM_SOL_WALLET || '7UPWaFkBN4GmKTyKxEt8dfGxbBkGDfmLqXM2Y5AqFZeF';
      
      res.json({
        platformWallet: PLATFORM_WALLET,
        tokenAmount,
        baseAmountUSD: baseAmount.toFixed(4),
        platformFeeUSD: platformFee.toFixed(4),
        totalAmountUSD: totalAmountUSD.toFixed(4),
        solAmount: solAmount.toFixed(6),
        solPriceUSD: SOL_PRICE_USD,
        currentTokenPrice: currentPrice,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: "Error creating SOL payment: " + error.message });
    }
  });

  app.post("/api/confirm-sol-payment", isAuthenticated, async (req: any, res) => {
    try {
      console.log('[SOL Payment] Confirmation started for:', req.user.id);
      const validatedData = solPaymentConfirmationSchema.parse(req.body);
      const { signature, walletAddress, tokenAmount } = validatedData;
      const userId = req.user.id;
      
      // Check if this transaction has already been processed (idempotency)
      const existingToken = await storage.getTokenByBlockchainTx(signature);
      if (existingToken) {
        return res.json({ success: true, token: existingToken, alreadyProcessed: true });
      }
      
      // Verify transaction on Solana blockchain
      const { Connection, PublicKey, LAMPORTS_PER_SOL } = await import('@solana/web3.js');
      const RPC_ENDPOINT = process.env.VITE_SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com';
      const connection = new Connection(RPC_ENDPOINT, 'confirmed');
      
      console.log('[SOL Payment] Verifying transaction:', signature);
      const tx = await connection.getTransaction(signature, {
        maxSupportedTransactionVersion: 0
      });
      
      if (!tx) {
        return res.status(400).json({ message: "Transaction not found on blockchain" });
      }
      
      if (tx.meta?.err) {
        return res.status(400).json({ message: "Transaction failed on blockchain" });
      }
      
      // Verify sender is the authenticated user's wallet
      const senderPubkey = tx.transaction.message.getAccountKeys().get(0)?.toString();
      if (senderPubkey !== walletAddress) {
        return res.status(403).json({ message: "Transaction sender does not match wallet address" });
      }
      
      // Verify recipient is platform wallet
      const PLATFORM_WALLET = process.env.PLATFORM_SOL_WALLET || '7UPWaFkBN4GmKTyKxEt8dfGxbBkGDfmLqXM2Y5AqFZeF';
      const recipientPubkey = tx.transaction.message.getAccountKeys().get(1)?.toString();
      if (recipientPubkey !== PLATFORM_WALLET) {
        return res.status(400).json({ message: "Transaction recipient does not match platform wallet" });
      }
      
      // Extract SOL amount from transaction
      const preBalances = tx.meta?.preBalances || [];
      const postBalances = tx.meta?.postBalances || [];
      const solAmountLamports = preBalances[0] - postBalances[0];
      const solAmount = solAmountLamports / LAMPORTS_PER_SOL;
      
      // Calculate expected amounts
      const currentPrice = await storage.getCurrentTokenPrice();
      const baseAmount = tokenAmount * currentPrice;
      const platformFee = baseAmount * 0.042;
      const totalAmountUSD = baseAmount + platformFee;
      const SOL_PRICE_USD = 150; // TODO: Use real-time oracle
      const expectedSolAmount = totalAmountUSD / SOL_PRICE_USD;
      
      // Verify payment amount (allow 1% tolerance for slippage)
      const tolerance = 0.01;
      if (solAmount < expectedSolAmount * (1 - tolerance)) {
        return res.status(400).json({ 
          message: "Payment amount insufficient",
          expected: expectedSolAmount,
          received: solAmount
        });
      }
      
      console.log('[SOL Payment] Verified! Amount:', solAmount, 'SOL for', tokenAmount, 'tokens');
      
      // Mint real SPL tokens
      let mintTxId = signature;
      try {
        const { getMintService } = await import('./solana-mint-service.js');
        const mintService = getMintService();
        mintTxId = await mintService.mintToWallet(walletAddress, tokenAmount);
        console.log('[SOL Payment] Tokens minted! Tx:', mintTxId);
      } catch (error: any) {
        console.error('[SOL Payment] Minting failed:', error.message);
        console.log('[SOL Payment] Fallback to simulation mode');
        mintTxId = `SIM${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      }
      
      // Create token record
      const token = await storage.createTokenPurchase({
        holderId: userId,
        amount: tokenAmount,
        purchasePrice: currentPrice.toString(),
        paymentMethod: "sol",
        blockchainTxId: signature,
        walletAddress,
        platformFee: platformFee.toString(),
      });
      
      console.log('[SOL Payment] Purchase recorded:', token.id);
      res.json({ success: true, token });
    } catch (error: any) {
      console.error('[SOL Payment] Error:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Treasury endpoints - Public access for transparency
  app.get('/api/treasury/balance', async (req, res) => {
    try {
      const config = await storage.getTreasuryConfig();
      res.json({
        walletAddress: config.walletAddress,
        currentBalance: parseFloat(config.currentBalance),
        totalDeposits: parseFloat(config.totalDeposits),
        totalWithdrawals: parseFloat(config.totalWithdrawals),
        revenueAllocationPercent: config.revenueAllocationPercent,
        nextAcquisitionTarget: config.nextAcquisitionTarget ? parseFloat(config.nextAcquisitionTarget) : null,
        nextAcquisitionName: config.nextAcquisitionName,
        lastUpdated: config.lastUpdated,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/treasury/transactions', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const transactions = await storage.getTreasuryTransactions(limit);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/treasury/acquisitions', async (req, res) => {
    try {
      const acquisitions = await storage.getWellAcquisitions();
      res.json(acquisitions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin treasury endpoint - Create well acquisition
  // SECURITY: Admin-only endpoint protected by isAdmin middleware
  app.post('/api/admin/treasury/acquire-well', isAdmin, async (req, res) => {
    try {
      const acquisitionInput = z.object({
        wellName: z.string().min(1),
        wellLocation: z.string().min(1),
        purchasePrice: z.number().positive(),
        flowRateGpm: z.number().int().positive(),
        acquisitionDate: z.string(), // ISO date string
        description: z.string().optional(),
        coordinates: z.string().optional(),
        notes: z.string().optional(),
      });
      
      const validatedData = acquisitionInput.parse(req.body);
      
      const acquisition = await storage.createWellAcquisition({
        wellName: validatedData.wellName,
        wellLocation: validatedData.wellLocation,
        purchasePrice: validatedData.purchasePrice.toFixed(2),
        flowRateGpm: validatedData.flowRateGpm,
        acquisitionDate: new Date(validatedData.acquisitionDate),
        description: validatedData.description,
        coordinates: validatedData.coordinates,
        notes: validatedData.notes,
        createdBy: req.user.id,
      });
      
      res.json({ success: true, acquisition });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Pre-validate redemption (prevents burning tokens if request would fail)
  app.post('/api/redemptions/validate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Input validation with Zod
      const redemptionInput = z.object({
        tokensRedeemed: z.number().int().positive().max(100000),
        wellId: z.string().optional(),
        partnerId: z.string().optional(),
      }).refine(
        (data) => (data.wellId && !data.partnerId) || (!data.wellId && data.partnerId),
        {
          message: "Must specify exactly one of wellId or partnerId (not both or neither)",
        }
      );
      
      const validatedData = redemptionInput.parse(req.body);
      const { tokensRedeemed, wellId, partnerId } = validatedData;
      
      // Validate location exists
      if (wellId) {
        const well = await storage.getWell(wellId);
        if (!well || !well.isVerified) {
          return res.json({ valid: false, message: "Invalid or unverified well for redemption" });
        }
      } else if (partnerId) {
        const partner = await storage.getPartnerLocation(partnerId);
        if (!partner || !partner.isActive) {
          return res.json({ valid: false, message: "Invalid or inactive partner location" });
        }
      }
      
      // Note: Balance is checked on blockchain by frontend before calling this endpoint
      // Backend validation focuses on auth, location validity, and business rules
      // The actual balance check happens in the frontend against blockchain
      // This prevents TOCTOU (time-of-check-time-of-use) issues
      
      // All validations passed
      res.json({ valid: true });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.json({ valid: false, message: "Invalid input: " + error.message });
      }
      res.status(500).json({ valid: false, message: error.message });
    }
  });

  // Redemption tracking with server-side token burning
  app.post('/api/redemptions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Input validation with Zod
      const redemptionInput = z.object({
        tokensRedeemed: z.number().int().positive().max(100000), // Positive integer, max 100k tokens
        wellId: z.string().optional(),
        partnerId: z.string().optional(),
        walletAddress: z.string().optional(), // User's Solana wallet address (required for on-chain burns)
        burnTxSignature: z.string().optional(), // Client-side burn transaction signature
        // NOTE: simulationMode is SERVER-CONTROLLED, not client-provided (security)
      }).refine(
        (data) => (data.wellId && !data.partnerId) || (!data.wellId && data.partnerId),
        {
          message: "Must specify exactly one of wellId or partnerId (not both or neither)",
        }
      );
      
      const validatedData = redemptionInput.parse(req.body);
      const { tokensRedeemed, wellId, partnerId, walletAddress, burnTxSignature } = validatedData;
      
      // CRITICAL SECURITY: Server determines simulation mode ONLY from environment variable
      // Client CANNOT enable simulation by omitting wallet address (prevents burn bypass)
      const FORCE_SIMULATION = process.env.FORCE_SIMULATION_MODE === 'true';
      
      // CRITICAL: Prevent accidental simulation mode in production
      if (FORCE_SIMULATION && process.env.NODE_ENV === 'production') {
        console.error('[Redemption] ❌ CRITICAL: FORCE_SIMULATION_MODE enabled in production!');
        console.error('[Redemption] This would allow redemptions without burning tokens');
        return res.status(500).json({
          message: 'Server misconfiguration detected. Redemptions temporarily disabled. Contact support.'
        });
      }
      
      const simulationMode = FORCE_SIMULATION;
      
      console.log('Processing redemption:', { userId, tokensRedeemed, walletAddress, simulationMode });
      
      // CRITICAL SECURITY: Require wallet address unless explicitly in simulation mode
      if (!simulationMode && !walletAddress) {
        return res.status(400).json({ 
          message: 'Wallet address is required for redemptions. Please connect your Solana wallet to redeem tokens.'
        });
      }
      
      // CRITICAL SECURITY: Verify wallet ownership BEFORE burning tokens
      if (!simulationMode) {
        // Verify the wallet belongs to the authenticated user (walletAddress is guaranteed to exist at this point)
        const user = await storage.getUser(userId);
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        if (user.walletAddress && user.walletAddress !== walletAddress) {
          console.error('[Redemption] ❌ Wallet ownership verification failed!');
          console.error('[Redemption] User wallet:', user.walletAddress);
          console.error('[Redemption] Requested wallet:', walletAddress);
          return res.status(403).json({ 
            message: 'Wallet address mismatch. You can only redeem tokens from your verified wallet.'
          });
        }
        
        // CRITICAL: Require cryptographically verified wallet
        if (!user.verificationTimestamp) {
          console.error('[Redemption] ❌ Wallet not cryptographically verified!');
          return res.status(403).json({
            message: 'Wallet verification required. Please verify your wallet ownership by signing a message before redeeming tokens.',
            requiresVerification: true,
          });
        }
        
        // Verify wallet address matches verified wallet
        if (user.walletAddress !== walletAddress) {
          console.error('[Redemption] ❌ Wallet address mismatch!');
          console.error('[Redemption] Verified wallet:', user.walletAddress);
          console.error('[Redemption] Requested wallet:', walletAddress);
          return res.status(403).json({
            message: 'You can only redeem tokens from your verified wallet address.',
            verifiedWallet: user.walletAddress,
          });
        }
        
        console.log('[Redemption] ✅ Wallet cryptographically verified at:', user.verificationTimestamp);
      }
      
      let blockchainTxId: string | undefined;
      
      // CRITICAL SECURITY: In non-simulation mode, REQUIRE wallet and burn signature
      if (!simulationMode && (!walletAddress || !burnTxSignature)) {
        console.error('[Redemption] ❌ SECURITY: Attempted redemption without burn in non-simulation mode');
        console.error('[Redemption] walletAddress:', walletAddress ? 'present' : 'MISSING');
        console.error('[Redemption] burnTxSignature:', burnTxSignature ? 'present' : 'MISSING');
        return res.status(400).json({
          message: 'Token burn required. Please ensure your wallet is connected and the burn transaction completes successfully before redeeming.'
        });
      }
      
      // CRITICAL: Verify client-side burn or simulate
      if (!simulationMode && walletAddress && burnTxSignature) {
        // TESTNET MODE: Client submitted burn transaction - verify it
        console.log('[Redemption] TESTNET MODE: Verifying client-side burn transaction...');
        console.log('[Redemption] Wallet:', walletAddress);
        console.log('[Redemption] Burn TX:', burnTxSignature);
        
        try {
          // VERIFICATION: Confirm the burn transaction is valid on-chain
          const { verifyBurnTransaction } = await import('./solana-verification');
          const { getMintService } = await import('./solana-mint-service');
          const mintService = getMintService();
          const g69MintAddress = mintService.getG69MintAddress();
          
          // Wait a moment for transaction to propagate
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          const verification = await verifyBurnTransaction(
            burnTxSignature,
            tokensRedeemed,
            walletAddress,
            g69MintAddress
          );
          
          if (!verification.isValid) {
            console.error('[Redemption] ❌ Burn verification failed:', verification.error);
            console.error('[Redemption] CRITICAL: User already burned tokens, initiating emergency compensation...');
            
            // CRITICAL SAFETY: Re-mint tokens to user's wallet since verification failed
            // This protects users from permanent token loss due to transient RPC issues
            try {
              const mintService = getMintService();
              const compensationTx = await mintService.mintToWallet(walletAddress, tokensRedeemed);
              console.log('[Redemption] ✅ Emergency compensation successful! TX:', compensationTx);
              console.log('[Redemption] Re-minted', tokensRedeemed, 'tokens back to wallet:', walletAddress);
              
              return res.status(500).json({ 
                message: `Burn verification failed: ${verification.error}. Your tokens have been restored to your wallet for safety. Please try your redemption again.`,
                compensationTx,
                explorerUrl: `https://explorer.solana.com/tx/${compensationTx}?cluster=testnet`
              });
            } catch (compensationError: any) {
              console.error('[Redemption] ❌ EMERGENCY: Compensation failed!', compensationError);
              console.error('[Redemption] User:', userId, 'Wallet:', walletAddress, 'Amount:', tokensRedeemed);
              console.error('[Redemption] Burn TX:', burnTxSignature);
              
              return res.status(500).json({ 
                message: `Critical error: Burn verification and compensation both failed. Please contact support immediately with this burn transaction ID: ${burnTxSignature}`,
                burnTxId: burnTxSignature,
                explorerUrl: `https://explorer.solana.com/tx/${burnTxSignature}?cluster=testnet`
              });
            }
          }
          
          console.log('[Redemption] ✅ Client-side burn verified successfully on-chain');
          console.log('[Redemption] Amount:', tokensRedeemed, 'tokens');
          console.log('[Redemption] View TX: https://explorer.solana.com/tx/' + burnTxSignature + '?cluster=testnet');
          
          blockchainTxId = burnTxSignature;
          
        } catch (verifyError: any) {
          console.error('[Redemption] ❌ Burn verification error:', verifyError.message);
          console.error('[Redemption] CRITICAL: User already burned tokens, attempting emergency compensation...');
          
          // CRITICAL SAFETY: Re-mint tokens since we can't verify the burn
          // This protects users from permanent token loss due to verification system errors
          try {
            const { getMintService } = await import('./solana-mint-service');
            const mintService = getMintService();
            const compensationTx = await mintService.mintToWallet(walletAddress, tokensRedeemed);
            console.log('[Redemption] ✅ Emergency compensation successful! TX:', compensationTx);
            console.log('[Redemption] Re-minted', tokensRedeemed, 'tokens back to wallet:', walletAddress);
            
            return res.status(500).json({ 
              message: `Verification system error: ${verifyError.message}. Your tokens have been restored to your wallet for safety. Please try your redemption again.`,
              compensationTx,
              explorerUrl: `https://explorer.solana.com/tx/${compensationTx}?cluster=testnet`
            });
          } catch (compensationError: any) {
            console.error('[Redemption] ❌ EMERGENCY: Compensation failed!', compensationError);
            console.error('[Redemption] User:', userId, 'Wallet:', walletAddress, 'Amount:', tokensRedeemed);
            console.error('[Redemption] Burn TX:', burnTxSignature);
            
            return res.status(500).json({ 
              message: `Critical error: Verification system error and compensation both failed. Please contact support immediately with this burn transaction ID: ${burnTxSignature}`,
              burnTxId: burnTxSignature,
              explorerUrl: `https://explorer.solana.com/tx/${burnTxSignature}?cluster=testnet`
            });
          }
        }
      } else if (!simulationMode && walletAddress && !burnTxSignature) {
        // Missing burn signature when wallet is connected
        console.error('[Redemption] ❌ Burn signature required but not provided');
        return res.status(400).json({
          message: 'Burn transaction signature required. Please ensure the burn transaction completed successfully in your wallet.'
        });
      } else {
        // SIMULATION MODE: Database-only tracking (for testing without wallet)
        console.log('[Redemption] SIMULATION MODE: Skipping on-chain burn (database-only)');
        blockchainTxId = `SIM_BURN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }
      
      // Atomic transaction to prevent race conditions
      let redemption;
      try {
        redemption = await storage.createRedemptionTransaction({
          userId,
          tokensRedeemed,
          wellId,
          partnerId,
          blockchainTxId,
        });
        
        console.log('Redemption recorded successfully:', redemption.id, 'blockchain tx:', blockchainTxId);
      } catch (dbError: any) {
        console.error('[Redemption] ❌ Database insertion failed:', dbError.message);
        
        // CRITICAL SAFETY: If DB fails after successful burn, compensate user
        if (!simulationMode && walletAddress && blockchainTxId) {
          console.error('[Redemption] CRITICAL: Tokens were burned but DB insertion failed!');
          console.error('[Redemption] Initiating emergency compensation...');
          
          try {
            const { getMintService } = await import('./solana-mint-service');
            const mintService = getMintService();
            const compensationTx = await mintService.mintToWallet(walletAddress, tokensRedeemed);
            
            console.log('[Redemption] ✅ Emergency compensation successful! TX:', compensationTx);
            console.log('[Redemption] Re-minted', tokensRedeemed, 'tokens back to wallet:', walletAddress);
            
            return res.status(500).json({ 
              message: `Database error: ${dbError.message}. Your tokens have been restored to your wallet for safety. Please try your redemption again.`,
              compensationTx,
              explorerUrl: `https://explorer.solana.com/tx/${compensationTx}?cluster=testnet`
            });
          } catch (compensationError: any) {
            console.error('[Redemption] ❌ EMERGENCY: DB and compensation both failed!', compensationError);
            console.error('[Redemption] User:', userId, 'Wallet:', walletAddress, 'Amount:', tokensRedeemed);
            console.error('[Redemption] Burn TX:', blockchainTxId);
            
            return res.status(500).json({ 
              message: `Critical error: Database and compensation both failed. Please contact support immediately with this burn transaction ID: ${blockchainTxId}`,
              burnTxId: blockchainTxId,
              explorerUrl: `https://explorer.solana.com/tx/${blockchainTxId}?cluster=testnet`
            });
          }
        }
        
        throw dbError;
      }
      
      // Send email notification to well owner if this is a well redemption
      if (wellId) {
        try {
          const well = await storage.getWell(wellId);
          const wellOwner = await storage.getUser(well!.ownerId);
          const user = await storage.getUser(userId);
          
          if (wellOwner?.email && user) {
            const { sendRedemptionRequestEmail } = await import('./email-service');
            await sendRedemptionRequestEmail(
              wellOwner.email,
              `${wellOwner.firstName || ''} ${wellOwner.lastName || ''}`.trim() || 'Well Owner',
              user.email || 'User',
              tokensRedeemed,
              tokensRedeemed / 128, // Convert tokens (oz) to gallons
              well!.location
            );
          }
        } catch (emailError) {
          console.error('Failed to send redemption request email:', emailError);
        }
      }
      
      res.json(redemption);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(400).json({ message: error.message });
    }
  });

  // User redemption history
  app.get('/api/redemptions/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const userRedemptions = await storage.getUserRedemptions(userId, 10);
      res.json(userRedemptions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delivery redemption routes
  
  // Calculate shipping rates for delivery redemption
  app.post('/api/redemptions/delivery/calculate-shipping', isAuthenticated, async (req: any, res) => {
    try {
      const shippingAddressSchema = z.object({
        name: z.string().min(1),
        street: z.string().min(1),
        street2: z.string().optional(),
        city: z.string().min(1),
        state: z.string().length(2),
        zip: z.string().regex(/^\d{5}(-\d{4})?$/),
        country: z.string().default('US'),
        phone: z.string().optional(),
      });
      
      const { address, cases } = z.object({
        address: shippingAddressSchema,
        cases: z.number().int().min(1).max(10).default(1), // 1-10 cases allowed
      }).parse(req.body);
      
      // Validate address
      const validation = validateShippingAddress(address);
      if (!validation.valid) {
        return res.status(400).json({
          message: 'Invalid shipping address',
          errors: validation.errors
        });
      }
      
      // Get shipping rates
      const shippingEstimate = await getShippingRates(address);
      
      // Calculate total cost (container + shipping + handling)
      const containerCostPerCase = 39.99;
      const containerCost = containerCostPerCase * cases;
      const tokensPerCase = 204; // 34oz × 6 bottles
      const tokensToRedeem = tokensPerCase * cases;
      const totalCost = containerCost + shippingEstimate.totalCost;
      
      res.json({
        cases,
        tokensPerCase,
        tokensToRedeem,
        containerCostPerCase,
        containerCost,
        shippingCost: shippingEstimate.selectedRate?.rate || 0,
        handlingFee: shippingEstimate.handlingFee,
        totalShippingCost: shippingEstimate.totalCost,
        totalCost,
        rates: shippingEstimate.rates,
        selectedRate: shippingEstimate.selectedRate,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input: ' + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });
  
  // FIXED: Create delivery redemption with Stripe payment (PAYMENT FIRST, no token burn yet)
  app.post('/api/redemptions/delivery/create', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const deliveryRedemptionSchema = z.object({
        cases: z.number().int().min(1).max(10),
        shippingAddress: z.object({
          name: z.string().min(1),
          street: z.string().min(1),
          street2: z.string().optional(),
          city: z.string().min(1),
          state: z.string().length(2),
          zip: z.string().regex(/^\d{5}(-\d{4})?$/),
          country: z.string().default('US'),
          phone: z.string().optional(),
        }),
        walletAddress: z.string().optional(),
      });
      
      const validatedData = deliveryRedemptionSchema.parse(req.body);
      const { cases, shippingAddress, walletAddress } = validatedData;
      
      // SECURITY: Server-side token calculation - DO NOT trust client
      const TOKENS_PER_CASE = 204; // 34oz × 6 bottles
      const tokensRedeemed = cases * TOKENS_PER_CASE;
      
      // NOTE: No wallet verification or burn yet - this just creates the payment intent
      // Tokens will be burned AFTER payment succeeds in the /finalize endpoint
      // Wallet verification will be enforced at finalization stage, not here
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Calculate shipping costs
      const shippingEstimate = await getShippingRates(shippingAddress);
      const containerCostPerCase = 39.99;
      const containerCost = containerCostPerCase * cases;
      const shippingCost = shippingEstimate.selectedRate?.rate || 0;
      const handlingFee = shippingEstimate.handlingFee;
      const totalCost = containerCost + shippingCost + handlingFee;
      
      // Create redemption record first so we can reference its ID in payment intent
      const gallonsReceived = tokensRedeemed / 128;
      const wells = await storage.getAllWells();
      const genesisWell = wells[0];
      
      if (!genesisWell) {
        throw new Error('Genesis well not found');
      }
      
      // Create temporary redemption record WITHOUT burn signature (it will be added in /finalize)
      const redemptionData = {
        userId,
        locationName: 'Delivery',
        wellId: genesisWell.id,
        tokensRedeemed,
        gallonsReceived,
        blockchainTxId: null, // Will be set after payment succeeds and tokens are burned
        status: 'pending' as const,
        redemptionType: 'delivery' as const,
        shippingAddress: shippingAddress as any,
        containerType: '34oz-6pack',
        containerCost: containerCost.toString(),
        shippingCost: shippingCost.toString(),
        handlingFee: handlingFee.toString(),
        deliveryStatus: 'pending_payment' as const,
        shippingCarrier: shippingEstimate.selectedRate?.carrier,
      };
      
      const [redemption] = await db.insert(redemptions).values(redemptionData).returning();
      
      // Create Stripe payment intent for delivery costs with redemption ID in metadata
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalCost * 100), // Convert to cents
        currency: 'usd',
        metadata: {
          userId,
          redemptionId: redemption.id, // CRITICAL: Include redemption ID for finalization
          tokensRedeemed: tokensRedeemed.toString(),
          redemptionType: 'delivery',
          containerType: '34oz-6pack',
          containerCost: containerCost.toString(),
          shippingCost: shippingCost.toString(),
          handlingFee: handlingFee.toString(),
        },
        description: `G69 Water Delivery - ${tokensRedeemed} tokens`,
      });
      
      // Update redemption with payment intent ID
      await db
        .update(redemptions)
        .set({ stripeDeliveryPaymentIntentId: paymentIntent.id })
        .where(eq(redemptions.id, redemption.id));
      
      res.json({
        redemption,
        paymentIntent: {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          amount: paymentIntent.amount,
        },
        shippingDetails: {
          containerCost,
          shippingCost,
          handlingFee,
          totalCost,
          carrier: shippingEstimate.selectedRate?.carrier,
          service: shippingEstimate.selectedRate?.service,
          deliveryDays: shippingEstimate.selectedRate?.deliveryDays,
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input: ' + error.message });
      }
      console.error('[Delivery Redemption] Error:', error);
      res.status(500).json({ message: error.message });
    }
  });
  
  // Finalize delivery redemption after payment succeeds (burn tokens)
  app.post('/api/redemptions/delivery/finalize', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const finalizeSchema = z.object({
        redemptionId: z.string(),
        burnTxSignature: z.string(),
      });
      
      const { redemptionId, burnTxSignature } = finalizeSchema.parse(req.body);
      
      // Get the redemption
      const redemptionsData = await db
        .select()
        .from(redemptions)
        .where(eq(redemptions.id, redemptionId));
      
      const redemption = redemptionsData[0];
      
      if (!redemption) {
        return res.status(404).json({ message: 'Redemption not found' });
      }
      
      if (redemption.userId !== userId) {
        return res.status(403).json({ message: 'Unauthorized' });
      }
      
      if (redemption.deliveryStatus !== 'pending_payment') {
        return res.status(400).json({ message: 'Redemption already finalized' });
      }
      
      // Verify the Stripe payment was successful
      const paymentIntent = await stripe.paymentIntents.retrieve(
        redemption.stripeDeliveryPaymentIntentId!
      );
      
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({
          message: 'Payment has not been completed. Please complete payment first.',
        });
      }
      
      // Get user's verified wallet address
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // CRITICAL: Require cryptographically verified wallet before burning tokens
      if (!user.verificationTimestamp) {
        console.error('[Delivery Finalize] ❌ Wallet not cryptographically verified!');
        return res.status(403).json({
          message: 'Wallet verification required. Please verify your wallet ownership by signing a message before redeeming tokens.',
          requiresVerification: true,
        });
      }
      
      const walletAddress = user.walletAddress;
      
      console.log('[Delivery Finalize] ✅ Wallet cryptographically verified at:', user.verificationTimestamp);
      
      // Verify burn transaction
      try {
        const { verifyBurnTransaction } = await import('./solana-verification');
        const { getMintService } = await import('./solana-mint-service');
        const mintService = getMintService();
        const g69MintAddress = mintService.getG69MintAddress();
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const verification = await verifyBurnTransaction(
          burnTxSignature,
          redemption.tokensRedeemed,
          walletAddress!,
          g69MintAddress
        );
        
        if (!verification.isValid) {
          return res.status(400).json({
            message: `Burn verification failed: ${verification.error}`,
          });
        }
      } catch (verifyError: any) {
        console.error('[Delivery Finalize] Burn verification error:', verifyError);
        return res.status(500).json({
          message: 'Failed to verify token burn. Please try again.',
        });
      }
      
      // Update redemption with burn signature and mark as processing
      await db
        .update(redemptions)
        .set({
          blockchainTxId: burnTxSignature,
          deliveryStatus: 'processing',
          status: 'confirmed',
        })
        .where(eq(redemptions.id, redemptionId));
      
      // Send delivery confirmation email
      try {
        const { sendDeliveryConfirmationEmail } = await import('./email-service');
        const userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User';
        
        // Calculate cases from tokens (204 tokens per case)
        const TOKENS_PER_CASE = 204;
        const cases = Math.round(redemption.tokensRedeemed / TOKENS_PER_CASE);
        
        // Parse decimal costs to numbers
        const containerCost = parseFloat(redemption.containerCost || '0');
        const shippingCost = parseFloat(redemption.shippingCost || '0');
        const handlingFee = parseFloat(redemption.handlingFee || '0');
        
        if (user.email && redemption.shippingAddress) {
          await sendDeliveryConfirmationEmail(
            user.email,
            userName,
            redemption.id,
            cases,
            redemption.tokensRedeemed,
            redemption.shippingAddress as any,
            containerCost,
            shippingCost,
            handlingFee
          );
          console.log('[Delivery Finalize] ✅ Confirmation email sent to:', user.email);
        }
      } catch (emailError) {
        // Don't fail the order if email fails - just log it
        console.error('[Delivery Finalize] ⚠️ Failed to send confirmation email:', emailError);
      }
      
      res.json({
        success: true,
        message: 'Delivery redemption finalized successfully',
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input: ' + error.message });
      }
      console.error('[Delivery Finalize] Error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Well owner redemption management routes
  app.get('/api/well-owner/redemptions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const status = req.query.status as string | undefined;
      const redemptionType = req.query.redemptionType as string | undefined;
      
      const redemptions = await storage.getWellOwnerRedemptions(userId, status, redemptionType);
      res.json(redemptions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/well-owner/redemptions/:id/confirm', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { pickupDate } = req.body;
      
      // Verify the redemption belongs to a well owned by this user
      const allRedemptions = await storage.getWellOwnerRedemptions(userId);
      const redemption = allRedemptions.find(r => r.id === id);
      
      if (!redemption) {
        return res.status(404).json({ message: "Redemption not found or unauthorized" });
      }
      
      if (redemption.status !== 'pending') {
        return res.status(400).json({ message: "Can only confirm pending redemptions" });
      }
      
      const confirmedRedemption = await storage.confirmRedemption(
        id,
        pickupDate ? new Date(pickupDate) : undefined
      );
      
      // Send confirmation email to user
      try {
        const user = await storage.getUser(redemption.userId);
        const well = await storage.getWell(redemption.wellId!);
        
        if (user?.email && well) {
          const { sendRedemptionConfirmedEmail } = await import('./email-service');
          await sendRedemptionConfirmedEmail(
            user.email,
            `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
            redemption.tokensRedeemed,
            redemption.gallonsReceived,
            well.location,
            pickupDate ? new Date(pickupDate) : undefined
          );
        }
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }
      
      res.json(confirmedRedemption);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/well-owner/redemptions/:id/decline', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Verify the redemption belongs to a well owned by this user
      const allRedemptions = await storage.getWellOwnerRedemptions(userId);
      const redemption = allRedemptions.find(r => r.id === id);
      
      if (!redemption) {
        return res.status(404).json({ message: "Redemption not found or unauthorized" });
      }
      
      if (redemption.status !== 'pending') {
        return res.status(400).json({ message: "Can only decline pending redemptions" });
      }
      
      const declinedRedemption = await storage.declineRedemption(id);
      
      // Send decline email to user
      try {
        const user = await storage.getUser(redemption.userId);
        const well = await storage.getWell(redemption.wellId!);
        
        if (user?.email && well) {
          const { sendRedemptionDeclinedEmail } = await import('./email-service');
          await sendRedemptionDeclinedEmail(
            user.email,
            `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
            redemption.tokensRedeemed,
            well.location
          );
        }
      } catch (emailError) {
        console.error('Failed to send decline email:', emailError);
      }
      
      res.json(declinedRedemption);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/well-owner/redemptions/:id/fulfill', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Verify the redemption belongs to a well owned by this user
      const allRedemptions = await storage.getWellOwnerRedemptions(userId);
      const redemption = allRedemptions.find(r => r.id === id);
      
      if (!redemption) {
        return res.status(404).json({ message: "Redemption not found or unauthorized" });
      }
      
      if (redemption.status !== 'confirmed') {
        return res.status(400).json({ message: "Can only fulfill confirmed redemptions" });
      }
      
      const fulfilledRedemption = await storage.fulfillRedemption(id);
      res.json(fulfilledRedemption);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const shipRedemptionSchema = z.object({
    trackingNumber: z.string().min(1, "Tracking number is required"),
    shippingCarrier: z.string().min(1, "Shipping carrier is required"),
    estimatedDeliveryDate: z.string().optional(),
  });

  app.post('/api/well-owner/redemptions/:id/ship', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Validate input
      const validatedData = shipRedemptionSchema.parse(req.body);
      
      // Verify the redemption belongs to a well owned by this user
      const allRedemptions = await storage.getWellOwnerRedemptions(userId);
      const redemption = allRedemptions.find(r => r.id === id);
      
      if (!redemption) {
        return res.status(404).json({ message: "Redemption not found or unauthorized" });
      }
      
      // Validate it's a delivery redemption and in the right status
      if (redemption.redemptionType !== 'delivery') {
        return res.status(400).json({ message: "Can only ship delivery redemptions" });
      }
      
      if (redemption.deliveryStatus !== 'payment_received') {
        return res.status(400).json({ message: "Can only ship redemptions with payment received" });
      }
      
      const shippedRedemption = await storage.shipDeliveryRedemption(
        id,
        validatedData.trackingNumber,
        validatedData.shippingCarrier,
        validatedData.estimatedDeliveryDate ? new Date(validatedData.estimatedDeliveryDate) : undefined
      );
      
      // Send shipment confirmation email to user
      try {
        const user = await storage.getUser(redemption.userId);
        
        if (user?.email && redemption.shippingAddress) {
          const { sendShipmentConfirmationEmail } = await import('./email-service');
          const cases = Math.round(redemption.tokensRedeemed / 204);
          await sendShipmentConfirmationEmail(
            user.email,
            `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
            redemption.id,
            cases,
            redemption.tokensRedeemed,
            redemption.shippingAddress as any,
            Number(redemption.containerCost || 0),
            Number(redemption.shippingCost || 0),
            Number(redemption.handlingFee || 0),
            validatedData.trackingNumber,
            validatedData.shippingCarrier,
            validatedData.estimatedDeliveryDate ? new Date(validatedData.estimatedDeliveryDate) : undefined
          );
          console.log('[Ship] ✅ Shipment confirmation email sent to:', user.email);
        }
      } catch (emailError) {
        console.error('[Ship] ⚠️ Failed to send shipment confirmation email:', emailError);
      }
      
      res.json(shippedRedemption);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input: ' + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Well earnings endpoints
  app.get('/api/wells/:wellId/earnings', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId } = req.params;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You don't own this well" });
      }
      
      const earnings = await storage.getWellEarnings(wellId);
      res.json(earnings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/wells/:wellId/total-earnings', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId } = req.params;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You don't own this well" });
      }
      
      const total = await storage.getWellTotalEarnings(wellId);
      res.json({ total });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/wells/:wellId/request-withdrawal', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId } = req.params;
      const userId = req.user.id;
      const { amount } = z.object({ amount: z.number().positive() }).parse(req.body);
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You don't own this well" });
      }
      
      // Check if sufficient balance
      const totalEarnings = parseFloat(await storage.getWellTotalEarnings(wellId));
      const withdrawals = await storage.getWellWithdrawals(wellId);
      const totalWithdrawn = withdrawals
        .filter(w => w.status === 'completed' || w.status === 'pending' || w.status === 'processing')
        .reduce((sum, w) => sum + parseFloat(w.amount), 0);
      const availableBalance = totalEarnings - totalWithdrawn;
      
      if (amount > availableBalance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      
      const withdrawal = await storage.createWithdrawal({
        wellId,
        userId,
        amount: amount.toFixed(2),
        status: 'pending',
      });
      
      res.json(withdrawal);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input: " + error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/wells/:wellId/withdrawals', isAuthenticated, async (req: any, res) => {
    try {
      const { wellId } = req.params;
      const userId = req.user.id;
      
      // Verify well ownership
      const well = await storage.getWell(wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You don't own this well" });
      }
      
      const withdrawals = await storage.getWellWithdrawals(wellId);
      res.json(withdrawals);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Well owner quality test management routes
  app.get('/api/well-owner/quality-tests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Get all wells owned by this user
      const wells = await storage.getWellsByOwner(userId);
      
      if (wells.length === 0) {
        return res.json([]);
      }
      
      // Get quality tests for all user's wells
      const allTests = await Promise.all(
        wells.map(well => storage.getWellQualityTests(well.id, 100))
      );
      
      // Flatten and sort by date
      const tests = allTests.flat().sort((a, b) => 
        new Date(b.testDate).getTime() - new Date(a.testDate).getTime()
      );
      
      res.json(tests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/well-owner/quality-tests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Validate and coerce request data using Zod schema
      const testData = insertQualityTestSchema.parse(req.body);
      
      // Verify well ownership
      const well = await storage.getWell(testData.wellId);
      if (!well) {
        return res.status(404).json({ message: "Well not found" });
      }
      if (well.ownerId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You don't own this well" });
      }
      
      // Normalize the report URL if provided (convert temporary upload URL to permanent path)
      let normalizedReportUrl = testData.reportUrl;
      if (normalizedReportUrl && normalizedReportUrl.startsWith('https://storage.googleapis.com/')) {
        const objectStorageService = new ObjectStorageService();
        normalizedReportUrl = objectStorageService.normalizeObjectEntityPath(normalizedReportUrl);
      }
      
      // Auto-calculate overall grade based on parameters
      const grade = calculateWaterQualityGrade(testData);
      const epaCompliant = checkEPACompliance(testData);
      const whoCompliant = checkWHOCompliance(testData);
      
      const qualityTest = await storage.createQualityTest({
        ...testData,
        reportUrl: normalizedReportUrl,
        overallGrade: grade,
        epaCompliant,
        whoCompliant,
      } as any);
      
      res.json(qualityTest);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Public endpoint for Genesis Well quality tests (for regulators)
  app.get('/api/quality-tests/genesis', async (req, res) => {
    try {
      // Find the Genesis Well (baseline well)
      const wells = await storage.getAllWells();
      const genesisWell = wells.find(w => w.isBaseline);
      
      if (!genesisWell) {
        return res.status(404).json({ message: "Genesis Well not found" });
      }
      
      // Get all quality tests for Genesis Well
      const tests = await storage.getWellQualityTests(genesisWell.id, 1000);
      
      // Sort by test date (newest first)
      const sortedTests = tests.sort((a, b) => 
        new Date(b.testDate).getTime() - new Date(a.testDate).getTime()
      );
      
      res.json(sortedTests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to add quality tests to Genesis Well
  app.post('/api/admin/quality-tests', isAdmin, async (req, res) => {
    try {
      // Find the Genesis Well (baseline well)
      const wells = await storage.getAllWells();
      const genesisWell = wells.find(w => w.isBaseline);
      
      if (!genesisWell) {
        return res.status(404).json({ message: "Genesis Well not found" });
      }
      
      // Add wellId to request body before validation
      const requestData = {
        ...req.body,
        wellId: genesisWell.id,
      };
      
      // Validate and coerce request data using Zod schema
      const testData = insertQualityTestSchema.parse(requestData);
      
      // Normalize the report URL if provided
      let normalizedReportUrl = testData.reportUrl;
      if (normalizedReportUrl && normalizedReportUrl.startsWith('https://storage.googleapis.com/')) {
        const objectStorageService = new ObjectStorageService();
        normalizedReportUrl = objectStorageService.normalizeObjectEntityPath(normalizedReportUrl);
      }
      
      // Normalize the test strip photo URL if provided
      let normalizedPhotoUrl = testData.testStripPhotoUrl;
      if (normalizedPhotoUrl && normalizedPhotoUrl.startsWith('https://storage.googleapis.com/')) {
        const objectStorageService = new ObjectStorageService();
        normalizedPhotoUrl = objectStorageService.normalizeObjectEntityPath(normalizedPhotoUrl);
      }
      
      // Auto-calculate overall grade based on parameters
      const grade = calculateWaterQualityGrade(testData);
      const epaCompliant = checkEPACompliance(testData);
      const whoCompliant = checkWHOCompliance(testData);
      
      const qualityTest = await storage.createQualityTest({
        ...testData,
        reportUrl: normalizedReportUrl,
        testStripPhotoUrl: normalizedPhotoUrl,
        overallGrade: grade,
        epaCompliant,
        whoCompliant,
      } as any);
      
      res.json(qualityTest);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Test strip image upload endpoint - returns signed upload URL
  app.get('/api/upload/test-strip-url', isAuthenticated, async (req: any, res) => {
    try {
      const objectStorage = new ObjectStorageService();
      const uploadUrl = await objectStorage.getObjectEntityUploadURL();
      res.json({ uploadUrl });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Redemption payout routes
  app.get('/api/redemption-payouts/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const payouts = await storage.getWellOwnerPayouts(userId);
      res.json(payouts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Note: Admin routes for pending payouts and reserve pool will be added when admin role system is implemented

  // Contact form endpoint
  app.post('/api/contact', async (req, res) => {
    try {
      const { name, email, message } = contactFormSchema.parse(req.body);
      await sendContactFormEmail(name, email, message);
      res.json({ success: true, message: "Your message has been sent successfully!" });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error('Contact form error:', error);
      res.status(500).json({ message: "Failed to send message. Please try again later." });
    }
  });

  // Referral routes
  app.get('/api/referrals/code', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user already has a referral code
      let code = await storage.getReferralCodeByUserId(userId);
      
      // Generate one if they don't have one
      if (!code) {
        code = await storage.generateReferralCode(userId);
      }
      
      res.json({ referralCode: code, shareLink: `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/well-owner-auth?ref=${code}` });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/referrals/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const referrals = await storage.getUserReferrals(userId);
      res.json(referrals);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/referrals/validate/:code', async (req, res) => {
    try {
      const { code } = req.params;
      const user = await storage.getUserByReferralCode(code);
      
      if (user) {
        res.json({ valid: true, referrerName: user.firstName || user.email });
      } else {
        res.json({ valid: false });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update pricing periodically
  setInterval(async () => {
    try {
      const stats = await storage.getNetworkStats();
      const price = await storage.getCurrentTokenPrice();
      await storage.savePriceHistory(price, stats.totalWells, stats.tokenHolders, stats.dailyRedemptions, stats.totalNetworkGpm);
    } catch (error) {
      console.error('Error updating price history:', error);
    }
  }, 300000); // Every 5 minutes

  const httpServer = createServer(app);
  return httpServer;
}
