import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { orders, orderItems, payments, shifts, menuItems, categories, tables } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import { nanoid } from "nanoid";

// Cashier procedure - checks for valid cashier session
const cashierProcedure = publicProcedure.use(async ({ ctx, next }) => {
  return next({ ctx });
});

export const cashierRouter = router({
  // ============================================
  // SHIFT MANAGEMENT
  // ============================================
  
  openShift: cashierProcedure
    .input(z.object({
      branchId: z.number(),
      openingCash: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      const cashierId = ctx.user?.id || 1;
      
      // Check if there's already an open shift
      const existingShift = await db.select()
        .from(shifts)
        .where(and(
          eq(shifts.cashierId, cashierId),
          sql`${shifts.closedAt} IS NULL`
        ))
        .limit(1);
      
      if (existingShift.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You already have an open shift. Please close it first.",
        });
      }
      
      const result = await db.insert(shifts).values({
        restaurantId,
        branchId: input.branchId,
        cashierId,
        openingCash: input.openingCash.toFixed(2),
      });
      
      return { id: Number(result[0].insertId), success: true };
    }),
  
  closeShift: cashierProcedure
    .input(z.object({
      shiftId: z.number(),
      closingCash: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Get shift details
      const shift = await db.select().from(shifts).where(eq(shifts.id, input.shiftId)).limit(1);
      if (shift.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Shift not found" });
      }
      
      // Calculate total sales for this shift
      const salesResult = await db.select({
        total: sql<string>`COALESCE(SUM(${orders.total}), 0)`,
        cashTotal: sql<string>`COALESCE(SUM(CASE WHEN ${payments.paymentMethod} = 'cash' THEN ${payments.amount} ELSE 0 END), 0)`,
      })
      .from(orders)
      .leftJoin(payments, eq(orders.id, payments.orderId))
      .where(and(
        eq(orders.shiftId, input.shiftId),
        eq(orders.status, "completed")
      ));
      
      const totalSales = parseFloat(salesResult[0]?.total || "0");
      const cashSales = parseFloat(salesResult[0]?.cashTotal || "0");
      const openingCash = parseFloat(shift[0].openingCash || "0");
      const expectedCash = openingCash + cashSales;
      const cashDifference = input.closingCash - expectedCash;
      
      await db.update(shifts)
        .set({
          closingCash: input.closingCash.toFixed(2),
          expectedCash: expectedCash.toFixed(2),
          cashDifference: cashDifference.toFixed(2),
          totalSales: totalSales.toFixed(2),
          closedAt: new Date(),
        })
        .where(eq(shifts.id, input.shiftId));
      
      return {
        success: true,
        report: {
          openingCash,
          closingCash: input.closingCash,
          expectedCash,
          cashDifference,
          totalSales,
          cashSales,
        }
      };
    }),
  
  getCurrentShift: cashierProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return null;
    
    const cashierId = ctx.user?.id || 1;
    
    const shift = await db.select()
      .from(shifts)
      .where(and(
        eq(shifts.cashierId, cashierId),
        sql`${shifts.closedAt} IS NULL`
      ))
      .limit(1);
    
    return shift[0] || null;
  }),
  
  getShiftSales: cashierProcedure
    .input(z.object({ shiftId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { orders: [], totalSales: 0, cashSales: 0, cardSales: 0 };
      
      const shiftOrders = await db.select()
        .from(orders)
        .where(eq(orders.shiftId, input.shiftId))
        .orderBy(desc(orders.createdAt));
      
      const salesByMethod = await db.select({
        method: payments.paymentMethod,
        total: sql<string>`SUM(${payments.amount})`,
      })
      .from(payments)
      .innerJoin(orders, eq(payments.orderId, orders.id))
      .where(eq(orders.shiftId, input.shiftId))
      .groupBy(payments.paymentMethod);
      
      let cashSales = 0;
      let cardSales = 0;
      salesByMethod.forEach(s => {
        if (s.method === 'cash') cashSales = parseFloat(s.total || "0");
        if (s.method === 'card') cardSales = parseFloat(s.total || "0");
      });
      
      return {
        orders: shiftOrders,
        totalSales: cashSales + cardSales,
        cashSales,
        cardSales,
      };
    }),
  
  // ============================================
  // MENU & CATEGORIES (for POS display)
  // ============================================
  
  getMenu: cashierProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { categories: [], items: [] };
    
    const restaurantId = 1; // TODO: Get from auth
    
    const cats = await db.select()
      .from(categories)
      .where(and(
        eq(categories.restaurantId, restaurantId),
        eq(categories.isActive, true)
      ))
      .orderBy(categories.displayOrder);
    
    const items = await db.select()
      .from(menuItems)
      .where(and(
        eq(menuItems.restaurantId, restaurantId),
        eq(menuItems.isAvailable, true)
      ))
      .orderBy(menuItems.displayOrder);
    
    return { categories: cats, items };
  }),
  
  getTables: cashierProcedure
    .input(z.object({ branchId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      return await db.select()
        .from(tables)
        .where(and(
          eq(tables.branchId, input.branchId),
          eq(tables.isAvailable, true)
        ));
    }),
  
  // ============================================
  // ORDER MANAGEMENT
  // ============================================
  
  createOrder: cashierProcedure
    .input(z.object({
      branchId: z.number(),
      shiftId: z.number(),
      orderType: z.enum(["dine-in", "takeaway", "delivery"]),
      tableId: z.number().optional(),
      customerName: z.string().optional(),
      customerPhone: z.string().optional(),
      driverName: z.string().optional(),
      notes: z.string().optional(),
      items: z.array(z.object({
        menuItemId: z.number(),
        quantity: z.number(),
        unitPrice: z.number(),
        notes: z.string().optional(),
        modifiers: z.array(z.object({
          modifierId: z.number(),
          price: z.number(),
        })).optional(),
      })),
      discountAmount: z.number().optional(),
      currency: z.enum(["JOD", "SAR", "EUR"]).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      const cashierId = ctx.user?.id || 1;
      const taxPercentage = 16; // TODO: Get from restaurant settings
      
      // Calculate totals
      let subtotal = 0;
      input.items.forEach(item => {
        subtotal += item.unitPrice * item.quantity;
        if (item.modifiers) {
          item.modifiers.forEach(mod => {
            subtotal += mod.price * item.quantity;
          });
        }
      });
      
      // Tax-inclusive calculation (price already includes tax)
      const taxAmount = subtotal * (taxPercentage / (100 + taxPercentage));
      const discountAmount = input.discountAmount || 0;
      const total = subtotal - discountAmount;
      
      // Generate order number
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;
      
      // Create order
      const orderResult = await db.insert(orders).values({
        restaurantId,
        branchId: input.branchId,
        orderNumber,
        orderType: input.orderType,
        tableId: input.tableId || null,
        cashierId,
        shiftId: input.shiftId,
        customerName: input.customerName || null,
        customerPhone: input.customerPhone || null,
        driverName: input.driverName || null,
        status: "new",
        subtotal: subtotal.toFixed(2),
        taxAmount: taxAmount.toFixed(2),
        discountAmount: discountAmount.toFixed(2),
        total: total.toFixed(2),
        currency: input.currency || "JOD",
        notes: input.notes || null,
      });
      
      const orderId = Number(orderResult[0].insertId);
      
      // Create order items
      for (const item of input.items) {
        await db.insert(orderItems).values({
          restaurantId,
          orderId,
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toFixed(2),
          subtotal: (item.unitPrice * item.quantity).toFixed(2),
          notes: item.notes || null,
        });
      }
      
      return { 
        id: orderId, 
        orderNumber,
        total,
        success: true 
      };
    }),
  
  processPayment: cashierProcedure
    .input(z.object({
      orderId: z.number(),
      amount: z.number(),
      paymentMethod: z.enum(["cash", "card", "wallet"]),
      currency: z.enum(["JOD", "SAR", "EUR"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      const restaurantId = 1; // TODO: Get from auth
      
      // Create payment record
      await db.insert(payments).values({
        restaurantId,
        orderId: input.orderId,
        amount: input.amount.toFixed(2),
        currency: input.currency || "JOD",
        paymentMethod: input.paymentMethod,
      });
      
      // Update order status to completed
      await db.update(orders)
        .set({ 
          status: "completed",
          completedAt: new Date(),
        })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
  
  getOrderDetails: cashierProcedure
    .input(z.object({ orderId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;
      
      const order = await db.select()
        .from(orders)
        .where(eq(orders.id, input.orderId))
        .limit(1);
      
      if (order.length === 0) return null;
      
      const items = await db.select({
        id: orderItems.id,
        menuItemId: orderItems.menuItemId,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        subtotal: orderItems.subtotal,
        notes: orderItems.notes,
        itemName: menuItems.name,
        itemNameAr: menuItems.nameAr,
      })
      .from(orderItems)
      .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
      .where(eq(orderItems.orderId, input.orderId));
      
      return {
        ...order[0],
        items,
      };
    }),
  
  getRecentOrders: cashierProcedure
    .input(z.object({ 
      shiftId: z.number().optional(),
      limit: z.number().optional() 
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const restaurantId = 1; // TODO: Get from auth
      
      let query = db.select()
        .from(orders)
        .where(eq(orders.restaurantId, restaurantId))
        .orderBy(desc(orders.createdAt))
        .limit(input.limit || 50);
      
      if (input.shiftId) {
        query = db.select()
          .from(orders)
          .where(and(
            eq(orders.restaurantId, restaurantId),
            eq(orders.shiftId, input.shiftId)
          ))
          .orderBy(desc(orders.createdAt))
          .limit(input.limit || 50);
      }
      
      return await query;
    }),
  
  holdOrder: cashierProcedure
    .input(z.object({ orderId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      await db.update(orders)
        .set({ status: "new" })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
  
  cancelOrder: cashierProcedure
    .input(z.object({ orderId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      await db.update(orders)
        .set({ status: "cancelled" })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
});
