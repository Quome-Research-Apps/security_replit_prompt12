import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { 
  insertHouseholdSchema, 
  insertCategorySchema, 
  insertTransactionSchema, 
  insertGoalSchema,
  insertGoalContributionSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper to get user's household
  async function getUserHousehold(userId: string) {
    return storage.getHouseholdByUserId(userId);
  }

  // Helper to verify resource belongs to user's household
  async function verifyHouseholdAccess(userId: string, householdId: string): Promise<boolean> {
    const household = await getUserHousehold(userId);
    return household?.id === householdId;
  }

  // Household routes
  app.get("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      res.json(household || null);
    } catch (error) {
      console.error("Error fetching household:", error);
      res.status(500).json({ message: "Failed to fetch household" });
    }
  });

  app.post("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has a household
      const existingHousehold = await getUserHousehold(userId);
      if (existingHousehold) {
        return res.status(400).json({ message: "User already belongs to a household" });
      }

      const parsed = insertHouseholdSchema.parse({ ...req.body, createdBy: userId });
      const household = await storage.createHousehold(parsed);
      
      // Add creator as owner
      await storage.addHouseholdMember({
        householdId: household.id,
        userId,
        role: "owner",
      });

      // Create default categories
      const defaultCategories = [
        { name: "Groceries", icon: "shopping-cart", color: "green", type: "expense" as const },
        { name: "Utilities", icon: "home", color: "blue", type: "expense" as const },
        { name: "Transportation", icon: "car", color: "purple", type: "expense" as const },
        { name: "Entertainment", icon: "gamepad", color: "pink", type: "expense" as const },
        { name: "Dining", icon: "utensils", color: "orange", type: "expense" as const },
        { name: "Healthcare", icon: "stethoscope", color: "red", type: "expense" as const },
        { name: "Salary", icon: "briefcase", color: "green", type: "income" as const },
        { name: "Freelance", icon: "briefcase", color: "teal", type: "income" as const },
      ];

      for (const cat of defaultCategories) {
        await storage.createCategory({ ...cat, householdId: household.id });
      }

      res.json(household);
    } catch (error) {
      console.error("Error creating household:", error);
      res.status(500).json({ message: "Failed to create household" });
    }
  });

  app.patch("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify user is owner or admin
      const member = await storage.getMemberByUserId(household.id, userId);
      if (!member || (member.role !== "owner" && member.role !== "admin")) {
        return res.status(403).json({ message: "Permission denied" });
      }

      const updates = insertHouseholdSchema.partial().parse(req.body);
      const updated = await storage.updateHousehold(household.id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Error updating household:", error);
      res.status(500).json({ message: "Failed to update household" });
    }
  });

  app.delete("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify user is owner
      const member = await storage.getMemberByUserId(household.id, userId);
      if (!member || member.role !== "owner") {
        return res.status(403).json({ message: "Only the owner can delete the household" });
      }

      await storage.deleteHousehold(household.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting household:", error);
      res.status(500).json({ message: "Failed to delete household" });
    }
  });

  // Members routes
  app.get("/api/household/members", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.json([]);
      }

      const members = await storage.getHouseholdMembers(household.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching members:", error);
      res.status(500).json({ message: "Failed to fetch members" });
    }
  });

  app.post("/api/household/invite", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify user is owner or admin
      const member = await storage.getMemberByUserId(household.id, userId);
      if (!member || (member.role !== "owner" && member.role !== "admin")) {
        return res.status(403).json({ message: "Permission denied" });
      }

      // In a real app, this would send an email invitation
      res.json({ success: true, message: "Invitation would be sent" });
    } catch (error) {
      console.error("Error sending invitation:", error);
      res.status(500).json({ message: "Failed to send invitation" });
    }
  });

  app.delete("/api/household/members/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify user is owner or admin
      const currentMember = await storage.getMemberByUserId(household.id, userId);
      if (!currentMember || (currentMember.role !== "owner" && currentMember.role !== "admin")) {
        return res.status(403).json({ message: "Permission denied" });
      }

      // Verify target member belongs to this household
      const targetMember = await storage.getHouseholdMemberById(req.params.id);
      if (!targetMember || targetMember.householdId !== household.id) {
        return res.status(404).json({ message: "Member not found" });
      }

      // Cannot remove the owner
      if (targetMember.role === "owner") {
        return res.status(403).json({ message: "Cannot remove the owner" });
      }

      await storage.removeHouseholdMember(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing member:", error);
      res.status(500).json({ message: "Failed to remove member" });
    }
  });

  // Categories routes
  app.get("/api/categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.json([]);
      }

      const categories = await storage.getCategories(household.id);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      const parsed = insertCategorySchema.parse({ ...req.body, householdId: household.id });
      const category = await storage.createCategory(parsed);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.delete("/api/categories/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify category belongs to user's household
      const category = await storage.getCategoryById(req.params.id);
      if (!category || category.householdId !== household.id) {
        return res.status(404).json({ message: "Category not found" });
      }

      await storage.deleteCategory(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Transactions routes
  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.json([]);
      }

      const recent = req.query.recent;
      if (recent) {
        const transactions = await storage.getRecentTransactions(household.id, 10);
        return res.json(transactions);
      }

      const transactions = await storage.getTransactions(household.id);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      const parsed = insertTransactionSchema.parse({ 
        ...req.body, 
        householdId: household.id,
        userId 
      });
      const transaction = await storage.createTransaction(parsed);
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  app.delete("/api/transactions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify transaction belongs to user's household
      const transaction = await storage.getTransactionById(req.params.id);
      if (!transaction || transaction.householdId !== household.id) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      await storage.deleteTransaction(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Stats route
  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.json({ totalBalance: 0, monthlyIncome: 0, monthlyExpenses: 0 });
      }

      const stats = await storage.getStats(household.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Goals routes
  app.get("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.json([]);
      }

      const goals = await storage.getGoals(household.id);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      const parsed = insertGoalSchema.parse({ 
        ...req.body, 
        householdId: household.id,
        createdBy: userId 
      });
      const goal = await storage.createGoal(parsed);
      res.json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(500).json({ message: "Failed to create goal" });
    }
  });

  app.delete("/api/goals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify goal belongs to user's household
      const goal = await storage.getGoalById(req.params.id);
      if (!goal || goal.householdId !== household.id) {
        return res.status(404).json({ message: "Goal not found" });
      }

      await storage.deleteGoal(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ message: "Failed to delete goal" });
    }
  });

  app.post("/api/goals/:id/contribute", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goalId = req.params.id;
      const household = await getUserHousehold(userId);
      
      if (!household) {
        return res.status(404).json({ message: "Household not found" });
      }

      // Verify goal belongs to user's household
      const goal = await storage.getGoalById(goalId);
      if (!goal || goal.householdId !== household.id) {
        return res.status(404).json({ message: "Goal not found" });
      }

      const parsed = insertGoalContributionSchema.parse({ 
        ...req.body, 
        goalId,
        userId 
      });
      const contribution = await storage.contributeToGoal(goalId, parsed);
      res.json(contribution);
    } catch (error) {
      console.error("Error contributing to goal:", error);
      res.status(500).json({ message: "Failed to add contribution" });
    }
  });

  return httpServer;
}
