import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  UtensilsCrossed,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Wallet,
  Clock,
  LogOut,
  Search,
  Percent,
  Pause,
  Play,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

interface HeldOrder {
  id: string;
  items: CartItem[];
  table?: string;
  type: string;
  createdAt: Date;
}

export default function CashierPOS() {
  const [, setLocation] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [orderType, setOrderType] = useState<"dine-in" | "takeaway" | "delivery">("dine-in");
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [shiftOpen, setShiftOpen] = useState(false);
  const [openingCash, setOpeningCash] = useState("");

  const { data: categories } = trpc.owner.getCategories.useQuery();
  const { data: menuItems } = trpc.owner.getMenuItems.useQuery({
    categoryId: selectedCategory || undefined,
  });
  const { data: tables } = trpc.owner.getTables.useQuery({});

  const addToCart = (item: { id: number; name: string; price: string }) => {
    const existingItem = cart.find((i) => i.id === item.id);
    if (existingItem) {
      setCart(
        cart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setCart([...cart, { ...item, price: parseFloat(item.price), quantity: 1 }]);
    }
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(
      cart
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setSelectedTable("");
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount;

  const holdOrder = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    const heldOrder: HeldOrder = {
      id: Date.now().toString(),
      items: [...cart],
      table: selectedTable,
      type: orderType,
      createdAt: new Date(),
    };
    setHeldOrders([...heldOrders, heldOrder]);
    clearCart();
    toast.success("Order held");
  };

  const resumeOrder = (orderId: string) => {
    const order = heldOrders.find((o) => o.id === orderId);
    if (order) {
      setCart(order.items);
      setSelectedTable(order.table || "");
      setOrderType(order.type as "dine-in" | "takeaway" | "delivery");
      setHeldOrders(heldOrders.filter((o) => o.id !== orderId));
      toast.success("Order resumed");
    }
  };

  const processPayment = (method: "cash" | "card" | "wallet") => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    toast.success(`Payment of $${total.toFixed(2)} processed via ${method}`);
    setPaymentDialogOpen(false);
    clearCart();
  };

  const openShift = () => {
    if (!openingCash) {
      toast.error("Please enter opening cash amount");
      return;
    }
    setShiftOpen(true);
    toast.success("Shift opened successfully");
  };

  const closeShift = () => {
    setShiftOpen(false);
    toast.success("Shift closed");
    setLocation("/login");
  };

  const filteredItems = menuItems?.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameAr?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!shiftOpen) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Open Shift</CardTitle>
            <p className="text-muted-foreground">Enter opening cash to start your shift</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Opening Cash Amount</label>
              <Input
                type="number"
                value={openingCash}
                onChange={(e) => setOpeningCash(e.target.value)}
                placeholder="0.00"
                className="text-2xl h-14 text-center"
              />
            </div>
            <Button className="w-full h-12" onClick={openShift}>
              <Clock className="mr-2 h-5 w-5" />
              Open Shift
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setLocation("/login")}>
              <LogOut className="mr-2 h-4 w-4" />
              Back to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-indigo-400">Electro-POS</h1>
          <Badge variant="outline" className="text-green-400 border-green-400">
            Shift Open
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white">
                <Clock className="mr-2 h-4 w-4" />
                Held ({heldOrders.length})
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Held Orders</SheetTitle>
                <SheetDescription>Resume or discard held orders</SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-3">
                {heldOrders.map((order) => (
                  <Card key={order.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">
                            {order.type} {order.table && `- Table ${order.table}`}
                          </p>
                          <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => resumeOrder(order.id)}>
                            <Play className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setHeldOrders(heldOrders.filter((o) => o.id !== order.id))}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {heldOrders.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No held orders</p>
                )}
              </div>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" size="sm" className="text-white" onClick={closeShift}>
            <LogOut className="mr-2 h-4 w-4" />
            Close Shift
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col p-4 overflow-hidden">
          <div className="flex gap-4 mb-4">
            <div className="flex gap-2">
              {(["dine-in", "takeaway", "delivery"] as const).map((type) => (
                <Button
                  key={type}
                  variant={orderType === type ? "default" : "outline"}
                  onClick={() => setOrderType(type)}
                  className="capitalize"
                >
                  {type}
                </Button>
              ))}
            </div>
            {orderType === "dine-in" && (
              <Select value={selectedTable} onValueChange={setSelectedTable}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Table" />
                </SelectTrigger>
                <SelectContent>
                  {tables?.map((table) => (
                    <SelectItem key={table.id} value={table.tableNumber}>
                      Table {table.tableNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu items..."
              className="pl-10"
            />
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              onClick={() => setSelectedCategory(null)}
              className="whitespace-nowrap"
            >
              All Items
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat.id)}
                className="whitespace-nowrap"
              >
                {cat.name}
              </Button>
            ))}
          </div>

          <ScrollArea className="flex-1">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredItems?.map((item) => (
                <Card
                  key={item.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => addToCart(item)}
                >
                  <CardContent className="p-4">
                    <div className="aspect-square bg-slate-100 rounded-lg mb-2 flex items-center justify-center">
                      <UtensilsCrossed className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="font-medium truncate">{item.name}</h3>
                    <p className="text-lg font-bold text-indigo-600 mt-1">${item.price}</p>
                  </CardContent>
                </Card>
              ))}
              {(!filteredItems || filteredItems.length === 0) && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No menu items found</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="w-96 bg-white border-l flex flex-col">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Current Order
              </h2>
              <Badge>{orderType}</Badge>
            </div>
            {selectedTable && <p className="text-sm text-muted-foreground mt-1">Table: {selectedTable}</p>}
          </div>

          <ScrollArea className="flex-1 p-4">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Cart is empty</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount ({discount}%)</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={holdOrder} disabled={cart.length === 0}>
                <Pause className="mr-2 h-4 w-4" />
                Hold
              </Button>
              <Button variant="outline" onClick={() => setDiscountDialogOpen(true)} disabled={cart.length === 0}>
                <Percent className="mr-2 h-4 w-4" />
                Discount
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={clearCart} disabled={cart.length === 0}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
              <Button onClick={() => setPaymentDialogOpen(true)} disabled={cart.length === 0} className="bg-green-600 hover:bg-green-700">
                <CreditCard className="mr-2 h-4 w-4" />
                Pay
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment</DialogTitle>
            <DialogDescription>Select payment method</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="text-center mb-6">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-4xl font-bold">${total.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Button variant="outline" className="h-24 flex-col" onClick={() => processPayment("cash")}>
                <Banknote className="h-8 w-8 mb-2" />
                Cash
              </Button>
              <Button variant="outline" className="h-24 flex-col" onClick={() => processPayment("card")}>
                <CreditCard className="h-8 w-8 mb-2" />
                Card
              </Button>
              <Button variant="outline" className="h-24 flex-col" onClick={() => processPayment("wallet")}>
                <Wallet className="h-8 w-8 mb-2" />
                Wallet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={discountDialogOpen} onOpenChange={setDiscountDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply Discount</DialogTitle>
            <DialogDescription>Enter discount percentage</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className="text-2xl h-14 text-center"
                min="0"
                max="100"
              />
              <span className="text-2xl">%</span>
            </div>
            <div className="flex gap-2 mt-4">
              {[5, 10, 15, 20, 25].map((d) => (
                <Button key={d} variant="outline" onClick={() => setDiscount(d)} className="flex-1">
                  {d}%
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscountDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => setDiscountDialogOpen(false)}>Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
