import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { orders, orderItems, menuItems } from "../drizzle/schema";
import { eq, and, desc, inArray } from "drizzle-orm";

const kitchenProcedure = publicProcedure.use(async ({ ctx, next }) => {
  return next({ ctx });
});

export const kitchenRouter = router({
  // Get all active orders for kitchen display
  getActiveOrders: kitchenProcedure
    .input(z.object({ branchId: z.number().optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { newOrders: [], preparing: [], ready: [] };
      
      const restaurantId = 1; // TODO: Get from auth
      
      const activeOrders = await db.select()
        .from(orders)
        .where(and(
          eq(orders.restaurantId, restaurantId),
          inArray(orders.status, ["new", "preparing", "ready"])
        ))
        .orderBy(orders.createdAt);
      
      // Get items for all orders
      const orderIds = activeOrders.map(o => o.id);
      let allItems: any[] = [];
      
      if (orderIds.length > 0) {
        allItems = await db.select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          menuItemId: orderItems.menuItemId,
          quantity: orderItems.quantity,
          notes: orderItems.notes,
          itemName: menuItems.name,
          itemNameAr: menuItems.nameAr,
        })
        .from(orderItems)
        .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
        .where(inArray(orderItems.orderId, orderIds));
      }
      
      // Group items by order
      const itemsByOrder = allItems.reduce((acc, item) => {
        if (!acc[item.orderId]) acc[item.orderId] = [];
        acc[item.orderId].push(item);
        return acc;
      }, {} as Record<number, typeof allItems>);
      
      // Attach items to orders and categorize
      const ordersWithItems = activeOrders.map(order => ({
        ...order,
        items: itemsByOrder[order.id] || [],
        waitTime: Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000), // minutes
      }));
      
      return {
        newOrders: ordersWithItems.filter(o => o.status === "new"),
        preparing: ordersWithItems.filter(o => o.status === "preparing"),
        ready: ordersWithItems.filter(o => o.status === "ready"),
      };
    }),
  
  // Start preparing an order
  startPreparing: kitchenProcedure
    .input(z.object({ orderId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      await db.update(orders)
        .set({ 
          status: "preparing",
          preparingAt: new Date(),
        })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
  
  // Mark order as ready
  markReady: kitchenProcedure
    .input(z.object({ orderId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      await db.update(orders)
        .set({ 
          status: "ready",
          readyAt: new Date(),
        })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
  
  // Mark order as served
  markServed: kitchenProcedure
    .input(z.object({ orderId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      await db.update(orders)
        .set({ 
          status: "served",
          servedAt: new Date(),
        })
        .where(eq(orders.id, input.orderId));
      
      return { success: true };
    }),
  
  // Get order details
  getOrderDetails: kitchenProcedure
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
});
