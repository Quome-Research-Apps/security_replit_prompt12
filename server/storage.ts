import { 
  households, 
  householdMembers, 
  categories, 
  transactions, 
  goals, 
  goalContributions,
  type Household, 
  type InsertHousehold,
  type HouseholdMember,
  type InsertHouseholdMember,
  type Category,
  type InsertCategory,
  type Transaction,
  type InsertTransaction,
  type Goal,
  type InsertGoal,
  type GoalContribution,
  type InsertGoalContribution
} from "@shared/schema";
import { users, type User } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Households
  getHousehold(id: string): Promise<Household | undefined>;
  getHouseholdByUserId(userId: string): Promise<Household | undefined>;
  createHousehold(household: InsertHousehold): Promise<Household>;
  updateHousehold(id: string, updates: Partial<InsertHousehold>): Promise<Household | undefined>;
  deleteHousehold(id: string): Promise<void>;

  // Household Members
  getHouseholdMembers(householdId: string): Promise<(HouseholdMember & { user?: User })[]>;
  addHouseholdMember(member: InsertHouseholdMember): Promise<HouseholdMember>;
  removeHouseholdMember(id: string): Promise<void>;
  getMemberByUserId(householdId: string, userId: string): Promise<HouseholdMember | undefined>;
  getHouseholdMemberById(id: string): Promise<HouseholdMember | undefined>;

  // Categories
  getCategories(householdId: string): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Transactions
  getTransactions(householdId: string): Promise<Transaction[]>;
  getRecentTransactions(householdId: string, limit: number): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  getStats(householdId: string): Promise<{ totalBalance: number; monthlyIncome: number; monthlyExpenses: number }>;

  // Goals
  getGoals(householdId: string): Promise<Goal[]>;
  getGoalById(id: string): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;
  contributeToGoal(goalId: string, contribution: InsertGoalContribution): Promise<GoalContribution>;
}

export class DatabaseStorage implements IStorage {
  // Households
  async getHousehold(id: string): Promise<Household | undefined> {
    const [household] = await db.select().from(households).where(eq(households.id, id));
    return household;
  }

  async getHouseholdByUserId(userId: string): Promise<Household | undefined> {
    const [member] = await db.select().from(householdMembers).where(eq(householdMembers.userId, userId));
    if (!member) return undefined;
    return this.getHousehold(member.householdId);
  }

  async createHousehold(household: InsertHousehold): Promise<Household> {
    const [created] = await db.insert(households).values(household).returning();
    return created;
  }

  async updateHousehold(id: string, updates: Partial<InsertHousehold>): Promise<Household | undefined> {
    const [updated] = await db.update(households).set(updates).where(eq(households.id, id)).returning();
    return updated;
  }

  async deleteHousehold(id: string): Promise<void> {
    await db.delete(households).where(eq(households.id, id));
  }

  // Household Members
  async getHouseholdMembers(householdId: string): Promise<(HouseholdMember & { user?: User })[]> {
    const members = await db.select().from(householdMembers).where(eq(householdMembers.householdId, householdId));
    const membersWithUsers = await Promise.all(
      members.map(async (member) => {
        const [user] = await db.select().from(users).where(eq(users.id, member.userId));
        return { ...member, user };
      })
    );
    return membersWithUsers;
  }

  async addHouseholdMember(member: InsertHouseholdMember): Promise<HouseholdMember> {
    const [created] = await db.insert(householdMembers).values(member).returning();
    return created;
  }

  async removeHouseholdMember(id: string): Promise<void> {
    await db.delete(householdMembers).where(eq(householdMembers.id, id));
  }

  async getMemberByUserId(householdId: string, userId: string): Promise<HouseholdMember | undefined> {
    const [member] = await db.select().from(householdMembers)
      .where(and(eq(householdMembers.householdId, householdId), eq(householdMembers.userId, userId)));
    return member;
  }

  async getHouseholdMemberById(id: string): Promise<HouseholdMember | undefined> {
    const [member] = await db.select().from(householdMembers).where(eq(householdMembers.id, id));
    return member;
  }

  // Categories
  async getCategories(householdId: string): Promise<Category[]> {
    return db.select().from(categories).where(eq(categories.householdId, householdId));
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [created] = await db.insert(categories).values(category).returning();
    return created;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Transactions
  async getTransactions(householdId: string): Promise<Transaction[]> {
    return db.select().from(transactions)
      .where(eq(transactions.householdId, householdId))
      .orderBy(desc(transactions.date));
  }

  async getRecentTransactions(householdId: string, limit: number): Promise<Transaction[]> {
    return db.select().from(transactions)
      .where(eq(transactions.householdId, householdId))
      .orderBy(desc(transactions.date))
      .limit(limit);
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  async getStats(householdId: string): Promise<{ totalBalance: number; monthlyIncome: number; monthlyExpenses: number }> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allTransactions = await db.select().from(transactions)
      .where(eq(transactions.householdId, householdId));

    const monthlyTransactions = allTransactions.filter(
      t => new Date(t.date) >= startOfMonth
    );

    let totalBalance = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    allTransactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'income') {
        totalBalance += amount;
      } else {
        totalBalance -= amount;
      }
    });

    monthlyTransactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'income') {
        monthlyIncome += amount;
      } else {
        monthlyExpenses += amount;
      }
    });

    return { totalBalance, monthlyIncome, monthlyExpenses };
  }

  // Goals
  async getGoals(householdId: string): Promise<Goal[]> {
    return db.select().from(goals)
      .where(eq(goals.householdId, householdId))
      .orderBy(desc(goals.createdAt));
  }

  async getGoalById(id: string): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal;
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    const [created] = await db.insert(goals).values(goal).returning();
    return created;
  }

  async deleteGoal(id: string): Promise<void> {
    await db.delete(goals).where(eq(goals.id, id));
  }

  async contributeToGoal(goalId: string, contribution: InsertGoalContribution): Promise<GoalContribution> {
    const [created] = await db.insert(goalContributions).values(contribution).returning();
    
    // Update goal current amount
    const [goal] = await db.select().from(goals).where(eq(goals.id, goalId));
    if (goal) {
      const newAmount = parseFloat(goal.currentAmount) + parseFloat(contribution.amount);
      const isCompleted = newAmount >= parseFloat(goal.targetAmount);
      await db.update(goals)
        .set({ 
          currentAmount: newAmount.toFixed(2),
          isCompleted 
        })
        .where(eq(goals.id, goalId));
    }

    return created;
  }
}

export const storage = new DatabaseStorage();
