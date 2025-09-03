import { 
  type JournalEntry, 
  type InsertJournalEntry, 
  type User, 
  type UpsertUser,
  users,
  journalEntries
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, or, ilike, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string }): Promise<void>;
  updateUserSubscriptionStatus(userId: string, status: string): Promise<void>;
  
  // Journal operations
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  getJournalEntriesByDate(userId: string, date: Date): Promise<JournalEntry[]>;
  getJournalEntriesByMood(userId: string, mood: number): Promise<JournalEntry[]>;
  getJournalEntriesByKeyword(userId: string, keyword: string): Promise<JournalEntry[]>;
  getJournalEntriesInRange(userId: string, startDate: Date, endDate: Date): Promise<JournalEntry[]>;
  createJournalEntry(userId: string, entry: InsertJournalEntry): Promise<JournalEntry>;
  deleteAllJournalEntries(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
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

  // Journal operations
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.date));
  }

  async getJournalEntriesByDate(userId: string, date: Date): Promise<JournalEntry[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.userId, userId),
          gte(journalEntries.date, startOfDay),
          lte(journalEntries.date, endOfDay)
        )
      )
      .orderBy(desc(journalEntries.date));
  }

  async getJournalEntriesByMood(userId: string, mood: number): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.userId, userId),
          eq(journalEntries.mood, mood)
        )
      )
      .orderBy(desc(journalEntries.date));
  }

  async getJournalEntriesByKeyword(userId: string, keyword: string): Promise<JournalEntry[]> {
    const normalizedKeyword = `%${keyword.toLowerCase()}%`;
    return await db
      .select()
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.userId, userId),
          or(
            ilike(journalEntries.text, normalizedKeyword),
            // Note: We can't easily query array fields with ilike, so we'll rely on text search for now
          )
        )
      )
      .orderBy(desc(journalEntries.date));
  }

  async getJournalEntriesInRange(userId: string, startDate: Date, endDate: Date): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.userId, userId),
          gte(journalEntries.date, startDate),
          lte(journalEntries.date, endDate)
        )
      )
      .orderBy(desc(journalEntries.date));
  }

  async createJournalEntry(userId: string, insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const keywords = this.extractKeywords(insertEntry.text);
    const [entry] = await db
      .insert(journalEntries)
      .values({
        ...insertEntry,
        userId,
        keywords,
      })
      .returning();
    return entry;
  }

  async deleteAllJournalEntries(userId: string): Promise<void> {
    await db.delete(journalEntries).where(eq(journalEntries.userId, userId));
  }

  async updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string }): Promise<void> {
    await db
      .update(users)
      .set({
        ...stripeInfo,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateUserSubscriptionStatus(userId: string, status: string): Promise<void> {
    await db
      .update(users)
      .set({
        subscriptionStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  private extractKeywords(text: string): string[] {
    const stopWords = ["et","je","tu","il","elle","nous","vous","ils","elles","le","la","les","un","une","des","à","de","du","en","que","qui","dans","sur","avec","pour","par","au","aux"];
    const words = text.toLowerCase().split(/\s+/)
      .map(word => word.replace(/[.,!?;:]/g, ''))
      .filter(word => word.length > 2 && !stopWords.includes(word));
    
    // Count word frequency and return words that appear frequently enough
    const wordCount: Record<string, number> = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });

    return Object.keys(wordCount);
  }
}

export const storage = new DatabaseStorage();
