import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import * as db from "./db";

// Middleware to check if user is owner
const ownerProcedure = publicProcedure.use(async ({ ctx, next }) => {
  // Will be properly implemented with auth context
  return next({ ctx });
});

export const ownerRouter = router({
  // ============================================
  // RESTAURANT PROFILE & BRANDING
  // ============================================
  
  getRestaurantProfile: ownerProcedure.query(async ({ ctx }) => {
    // TODO: Get restaurant ID from authenticated user
    const restaurantId = 1; // Placeholder
    return await db.getRestaurantById(restaurantId);
  }),
  
  updateRestaurantProfile: ownerProcedure
    .input(z.object({
      name: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      await db.updateRestaurantProfile(restaurantId, input);
      return { success: true };
    }),
  
  updateBranding: ownerProcedure
    .input(z.object({
      logo: z.string().optional(),
      primaryColor: z.string().optional(),
      language: z.enum(["en", "ar"]).optional(),
      receiptFooter: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      await db.updateRestaurantBranding(restaurantId, input);
      return { success: true };
    }),
  
  updateCurrencySettings: ownerProcedure
    .input(z.object({
      baseCurrency: z.enum(["JOD", "SAR", "EUR"]),
      taxPercentage: z.number().min(0).max(100),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      await db.updateRestaurantProfile(restaurantId, input);
      return { success: true };
    }),
  
  // ============================================
  // MENU CATEGORIES
  // ============================================
  
  getCategories: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    return await db.getCategoriesByRestaurant(restaurantId);
  }),
  
  createCategory: ownerProcedure
    .input(z.object({
      name: z.string(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      displayOrder: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      return await db.createCategory({ ...input, restaurantId });
    }),
  
  updateCategory: ownerProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      displayOrder: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      await db.updateCategory(id, data);
      return { success: true };
    }),
  
  deleteCategory: ownerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteCategory(input.id);
      return { success: true };
    }),
  
  // ============================================
  // MENU ITEMS
  // ============================================
  
  getMenuItems: ownerProcedure
    .input(z.object({ categoryId: z.number().optional() }))
    .query(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      if (input.categoryId) {
        return await db.getItemsByCategory(input.categoryId);
      }
      return await db.getItemsByRestaurant(restaurantId);
    }),
  
  createMenuItem: ownerProcedure
    .input(z.object({
      categoryId: z.number(),
      name: z.string(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      price: z.number(),
      image: z.string().optional(),
      isAvailable: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      return await db.createMenuItem({ ...input, restaurantId });
    }),
  
  updateMenuItem: ownerProcedure
    .input(z.object({
      id: z.number(),
      categoryId: z.number().optional(),
      name: z.string().optional(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      price: z.number().optional(),
      image: z.string().optional(),
      isAvailable: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateMenuItem(id, data);
      return { success: true };
    }),
  
  deleteMenuItem: ownerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteMenuItem(input.id);
      return { success: true };
    }),
  
  toggleMenuItemAvailability: ownerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.toggleMenuItemAvailability(input.id);
      return { success: true };
    }),
  
  // ============================================
  // BRANCHES
  // ============================================
  
  getBranches: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    return await db.getBranchesByRestaurant(restaurantId);
  }),
  
  createBranch: ownerProcedure
    .input(z.object({
      name: z.string(),
      address: z.string().optional(),
      phone: z.string().optional(),
      workingHours: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      return await db.createBranch({ ...input, restaurantId });
    }),
  
  updateBranch: ownerProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      address: z.string().optional(),
      phone: z.string().optional(),
      workingHours: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateBranch(id, data);
      return { success: true };
    }),
  
  // ============================================
  // TABLES
  // ============================================
  
  getTables: ownerProcedure
    .input(z.object({ branchId: z.number().optional() }))
    .query(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      if (input.branchId) {
        return await db.getTablesByBranch(input.branchId);
      }
      return await db.getTablesByRestaurant(restaurantId);
    }),
  
  createTable: ownerProcedure
    .input(z.object({
      branchId: z.number(),
      tableNumber: z.string(),
      capacity: z.number(),
      area: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return await db.createTable(input);
    }),
  
  updateTable: ownerProcedure
    .input(z.object({
      id: z.number(),
      tableNumber: z.string().optional(),
      capacity: z.number().optional(),
      area: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateTable(id, data);
      return { success: true };
    }),
  
  // ============================================
  // USER MANAGEMENT
  // ============================================
  
  getRestaurantUsers: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    return await db.getUsersByRestaurant(restaurantId);
  }),
  
  createUser: ownerProcedure
    .input(z.object({
      name: z.string(),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(["cashier", "kitchen", "hr"]),
      branchId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const restaurantId = 1; // TODO: Get from auth
      
      // Check if email already exists
      const existing = await db.getUserByEmail(input.email);
      if (existing) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Email already exists",
        });
      }
      
      return await db.createRestaurantUser({
        ...input,
        restaurantId,
        status: "active",
      });
    }),
  
  updateUser: ownerProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      email: z.string().email().optional(),
      role: z.enum(["cashier", "kitchen", "hr"]).optional(),
      branchId: z.number().optional(),
      status: z.enum(["active", "inactive"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateUser(id, data);
      return { success: true };
    }),
  
  resetUserPassword: ownerProcedure
    .input(z.object({
      userId: z.number(),
      newPassword: z.string().min(6),
    }))
    .mutation(async ({ input }) => {
      await db.resetUserPassword(input.userId, input.newPassword);
      return { success: true };
    }),
  
  // ============================================
  // DASHBOARD STATS
  // ============================================
  
  getDashboardStats: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    
    const users = await db.getUsersByRestaurant(restaurantId);
    const categories = await db.getCategoriesByRestaurant(restaurantId);
    const items = await db.getItemsByRestaurant(restaurantId);
    const branches = await db.getBranchesByRestaurant(restaurantId);
    const todaySales = await db.getTodaySales(restaurantId);
    const activeOrders = await db.getActiveOrdersCount(restaurantId);
    
    return {
      totalSales: todaySales.totalSales,
      activeOrders,
      staffMembers: users.length,
      menuItems: items.length,
      categories: categories.length,
      branches: branches.length,
    };
  }),
  
  getTodaySales: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    return await db.getTodaySales(restaurantId);
  }),
  
  getRecentOrders: ownerProcedure.query(async ({ ctx }) => {
    const restaurantId = 1; // TODO: Get from auth
    return await db.getRecentOrders(restaurantId, 10);
  }),
});
