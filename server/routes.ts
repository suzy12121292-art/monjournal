import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJournalEntrySchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get all journal entries for authenticated user
  app.get("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch journal entries" });
    }
  });

  // Get entries by date for authenticated user
  app.get("/api/entries/date/:date", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const date = new Date(req.params.date);
      const entries = await storage.getJournalEntriesByDate(userId, date);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries by date" });
    }
  });

  // Get entries by mood for authenticated user
  app.get("/api/entries/mood/:mood", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mood = parseInt(req.params.mood);
      const entries = await storage.getJournalEntriesByMood(userId, mood);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries by mood" });
    }
  });

  // Get entries by keyword for authenticated user
  app.get("/api/entries/keyword/:keyword", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const keyword = decodeURIComponent(req.params.keyword);
      const entries = await storage.getJournalEntriesByKeyword(userId, keyword);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries by keyword" });
    }
  });

  // Get entries in date range for authenticated user
  app.get("/api/entries/range/:startDate/:endDate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const startDate = new Date(req.params.startDate);
      const endDate = new Date(req.params.endDate);
      const entries = await storage.getJournalEntriesInRange(userId, startDate, endDate);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries in range" });
    }
  });

  // Create new journal entry for authenticated user
  app.post("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedEntry = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.createJournalEntry(userId, validatedEntry);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid entry data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create journal entry" });
      }
    }
  });

  // Delete all entries for authenticated user
  app.delete("/api/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteAllJournalEntries(userId);
      res.json({ message: "All journal entries deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete journal entries" });
    }
  });

  // Get subscription status for authenticated user
  app.get("/api/subscription", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json({ 
        subscriptionStatus: user?.subscriptionStatus || "free",
        isPremium: user?.subscriptionStatus === "active"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subscription status" });
    }
  });

  // Create subscription for authenticated user
  app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // If user already has an active subscription
      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        
        if (subscription.status === 'active') {
          return res.json({
            subscriptionId: subscription.id,
            clientSecret: null,
            message: "User already has active subscription"
          });
        }
      }

      if (!user.email) {
        return res.status(400).json({ error: 'No user email on file' });
      }

      // Create Stripe customer if not exists
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customerId });
      }

      // Create subscription (monthly €9.99)
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price_data: {
            currency: 'eur',
            product: 'IAM Premium - Accès aux fonctionnalités avancées',
            unit_amount: 999, // €9.99 in cents
            recurring: {
              interval: 'month',
            },
          },
        }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with subscription info
      await storage.updateUserStripeInfo(userId, {
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id
      });

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      console.error('Subscription creation error:', error);
      return res.status(400).json({ error: error.message });
    }
  });

  // Cancel subscription for authenticated user
  app.post('/api/cancel-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.stripeSubscriptionId) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      // Cancel at period end to allow user to use remaining time
      await stripe.subscriptions.update(user.stripeSubscriptionId, {
        cancel_at_period_end: true
      });

      await storage.updateUserSubscriptionStatus(userId, "cancelled");

      res.json({ message: "Subscription will be cancelled at the end of the billing period" });
    } catch (error: any) {
      console.error('Subscription cancellation error:', error);
      return res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
