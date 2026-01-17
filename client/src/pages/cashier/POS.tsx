import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Printer,
  FileText,
  History,
  Globe,
  Truck,
  Package,
  DollarSign,
  Calculator,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface CartItem {
  id: number;
  name: string;
  nameAr?: string;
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
  customerName?: string;
  driverName?: string;
  notes?: string;
}

export default function CashierPOS() {
  const [, setLocation] = useLocation();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const receiptRef = useRef<HTMLDivElement>(null);
  
  // State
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
  const [closingCash, setClosingCash] = useState("");
  const [closeShiftDialogOpen, setCloseShiftDialogOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<any>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [driverName, setDriverName] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "wallet">("cash");
  const [cashReceived, setCashReceived] = useState("");
  const [shiftData, setShiftData] = useState<any>(null);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  
  // Queries
  const { data: categories } = trpc.owner.getCategories.useQuery();
  const { data: menuItems, refetch: refetchMenu } = trpc.owner.getMenuItems.useQuery({
    categoryId: selectedCategory || undefined,
  });
  const { data: tables } = trpc.owner.getTables.useQuery({});
  const { data: restaurantSettings } = trpc.owner.getRestaurantProfile.useQuery();

  const addToCart = (item: { id: number; name: string; nameAr?: string | null; price: string }) => {
    const existingItem = cart.find((i) => i.id === item.id);
    if (existingItem) {
      setCart(
        cart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setCart([...cart, { 
        id: item.id,
        name: item.name, 
        nameAr: item.nameAr || undefined,
        price: parseFloat(item.price), 
        quantity: 1 
      }]);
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

  const updateItemNotes = (id: number, notes: string) => {
    setCart(cart.map((item) => 
      item.id === id ? { ...item, notes } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setSelectedTable("");
    setCustomerName("");
    setCustomerPhone("");
    setDriverName("");
    setOrderNotes("");
    setCashReceived("");
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = (subtotal * discount) / 100;
  const taxAmount = (subtotal - discountAmount) * 0.16 / 1.16; // Tax-inclusive
  const total = subtotal - discountAmount;
  const change = parseFloat(cashReceived || "0") - total;

  const holdOrder = () => {
    if (cart.length === 0) {
      toast.error(language === "ar" ? "السلة فارغة" : "Cart is empty");
      return;
    }
    const heldOrder: HeldOrder = {
      id: Date.now().toString(),
      items: [...cart],
      table: selectedTable,
      type: orderType,
      createdAt: new Date(),
      customerName,
      driverName,
      notes: orderNotes,
    };
    setHeldOrders([...heldOrders, heldOrder]);
    clearCart();
    toast.success(language === "ar" ? "تم حفظ الطلب" : "Order held");
  };

  const resumeOrder = (orderId: string) => {
    const order = heldOrders.find((o) => o.id === orderId);
    if (order) {
      setCart(order.items);
      setSelectedTable(order.table || "");
      setOrderType(order.type as "dine-in" | "takeaway" | "delivery");
      setCustomerName(order.customerName || "");
      setDriverName(order.driverName || "");
      setOrderNotes(order.notes || "");
      setHeldOrders(heldOrders.filter((o) => o.id !== orderId));
      toast.success(language === "ar" ? "تم استئناف الطلب" : "Order resumed");
    }
  };

  const processPayment = () => {
    if (cart.length === 0) {
      toast.error(language === "ar" ? "السلة فارغة" : "Cart is empty");
      return;
    }
    
    if (paymentMethod === "cash" && parseFloat(cashReceived) < total) {
      toast.error(language === "ar" ? "المبلغ المستلم أقل من المطلوب" : "Cash received is less than total");
      return;
    }
    
    // Create order
    const orderData = {
      orderNumber: `ORD-${Date.now()}`,
      type: orderType,
      table: selectedTable,
      customerName,
      customerPhone,
      driverName: orderType === "delivery" ? driverName : undefined,
      notes: orderNotes,
      items: cart,
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      total,
      paymentMethod,
      cashReceived: paymentMethod === "cash" ? parseFloat(cashReceived) : total,
      change: paymentMethod === "cash" ? change : 0,
      createdAt: new Date(),
    };
    
    setLastOrder(orderData);
    
    // Add to history
    setOrderHistory([orderData, ...orderHistory]);
    
    // Update shift data
    if (shiftData) {
      const newShiftData = { ...shiftData };
      newShiftData.totalSales += total;
      newShiftData.ordersCount += 1;
      if (paymentMethod === "cash") {
        newShiftData.cashSales += total;
      } else if (paymentMethod === "card") {
        newShiftData.cardSales += total;
      } else {
        newShiftData.walletSales += total;
      }
      setShiftData(newShiftData);
    }
    
    setPaymentDialogOpen(false);
    setReceiptDialogOpen(true);
    clearCart();
    toast.success(language === "ar" ? `تم الدفع بنجاح - ${total.toFixed(2)} JOD` : `Payment of ${total.toFixed(2)} JOD processed`);
  };

  const openShift = () => {
    if (!openingCash) {
      toast.error(language === "ar" ? "الرجاء إدخال مبلغ الافتتاح" : "Please enter opening cash amount");
      return;
    }
    setShiftData({
      openingCash: parseFloat(openingCash),
      startTime: new Date(),
      totalSales: 0,
      cashSales: 0,
      cardSales: 0,
      walletSales: 0,
      ordersCount: 0,
    });
    setShiftOpen(true);
    toast.success(language === "ar" ? "تم فتح الشفت بنجاح" : "Shift opened successfully");
  };

  const closeShift = () => {
    if (!closingCash) {
      toast.error(language === "ar" ? "الرجاء إدخال مبلغ الإغلاق" : "Please enter closing cash amount");
      return;
    }
    
    const expectedCash = shiftData.openingCash + shiftData.cashSales;
    const actualCash = parseFloat(closingCash);
    const difference = actualCash - expectedCash;
    
    toast.success(
      language === "ar" 
        ? `تم إغلاق الشفت - الفرق: ${difference.toFixed(2)} JOD` 
        : `Shift closed - Difference: ${difference.toFixed(2)} JOD`
    );
    
    setCloseShiftDialogOpen(false);
    setShiftOpen(false);
    setShiftData(null);
    setOrderHistory([]);
    setOpeningCash("");
    setClosingCash("");
    setLocation("/login");
  };

  const printReceipt = () => {
    if (receiptRef.current) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Receipt</title>
              <style>
                body { 
                  font-family: 'Courier New', monospace; 
                  font-size: 12px; 
                  width: 300px; 
                  margin: 0 auto; 
                  padding: 20px;
                }
                .center { text-align: center; }
                .right { text-align: right; }
                .bold { font-weight: bold; }
                .line { border-top: 1px dashed #000; margin: 8px 0; }
                .item { display: flex; justify-content: space-between; margin: 4px 0; }
                .logo { max-width: 100px; margin: 0 auto 10px; display: block; }
              </style>
            </head>
            <body>
              ${receiptRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const filteredItems = menuItems?.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameAr?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Open Shift Screen
  if (!shiftOpen) {
    return (
      <div className={`min-h-screen bg-slate-900 flex items-center justify-center p-4 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-end mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLanguage(language === "en" ? "ar" : "en")}
              >
                <Globe className="w-4 h-4 mr-1" />
                {language === "en" ? "العربية" : "English"}
              </Button>
            </div>
            <CardTitle className="text-2xl">{t("shift.openShift")}</CardTitle>
            <p className="text-muted-foreground">
              {language === "ar" ? "أدخل مبلغ الافتتاح لبدء الشفت" : "Enter opening cash to start your shift"}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>{t("shift.startingCash")}</Label>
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
              {t("shift.openShift")}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setLocation("/login")}>
              <LogOut className="mr-2 h-4 w-4" />
              {language === "ar" ? "العودة لتسجيل الدخول" : "Back to Login"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col bg-slate-100 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-indigo-400">Electro-POS</h1>
          <Badge variant="outline" className="text-green-400 border-green-400">
            <Clock className="w-3 h-3 mr-1" />
            {language === "ar" ? "الشفت مفتوح" : "Shift Open"}
          </Badge>
          {shiftData && (
            <Badge variant="secondary">
              <DollarSign className="w-3 h-3 mr-1" />
              {shiftData.totalSales.toFixed(2)} JOD
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className="text-white"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
          >
            <Globe className="w-4 h-4 mr-1" />
            {language === "en" ? "العربية" : "English"}
          </Button>
          
          {/* Order History */}
          <Button
            variant="ghost"
            size="sm"
            className="text-white"
            onClick={() => setHistoryDialogOpen(true)}
          >
            <History className="w-4 h-4 mr-1" />
            {language === "ar" ? "السجل" : "History"}
          </Button>
          
          {/* Held Orders */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white">
                <Pause className="mr-2 h-4 w-4" />
                {language === "ar" ? "محتجز" : "Held"} ({heldOrders.length})
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>{language === "ar" ? "الطلبات المحتجزة" : "Held Orders"}</SheetTitle>
                <SheetDescription>
                  {language === "ar" ? "استئناف أو حذف الطلبات المحتجزة" : "Resume or discard held orders"}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-3">
                {heldOrders.map((order) => (
                  <Card key={order.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">
                            {order.type} {order.table && `- ${language === "ar" ? "طاولة" : "Table"} ${order.table}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.items.length} {language === "ar" ? "أصناف" : "items"}
                          </p>
                          {order.customerName && (
                            <p className="text-sm">{order.customerName}</p>
                          )}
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
                  <p className="text-center text-muted-foreground py-8">
                    {language === "ar" ? "لا توجد طلبات محتجزة" : "No held orders"}
                  </p>
                )}
              </div>
            </SheetContent>
          </Sheet>
          
          {/* Close Shift */}
          <Button
            variant="ghost"
            size="sm"
            className="text-white"
            onClick={() => setCloseShiftDialogOpen(true)}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t("shift.closeShift")}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Side - Menu */}
        <div className="flex-1 flex flex-col p-4 overflow-hidden">
          {/* Order Type Selection */}
          <div className="flex gap-4 mb-4">
            <div className="flex gap-2">
              <Button
                variant={orderType === "dine-in" ? "default" : "outline"}
                onClick={() => setOrderType("dine-in")}
              >
                <UtensilsCrossed className="w-4 h-4 mr-2" />
                {t("pos.dineIn")}
              </Button>
              <Button
                variant={orderType === "takeaway" ? "default" : "outline"}
                onClick={() => setOrderType("takeaway")}
              >
                <Package className="w-4 h-4 mr-2" />
                {t("pos.takeaway")}
              </Button>
              <Button
                variant={orderType === "delivery" ? "default" : "outline"}
                onClick={() => setOrderType("delivery")}
              >
                <Truck className="w-4 h-4 mr-2" />
                {t("pos.delivery")}
              </Button>
            </div>
            
            {orderType === "dine-in" && (
              <Select value={selectedTable} onValueChange={setSelectedTable}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t("pos.selectTable")} />
                </SelectTrigger>
                <SelectContent>
                  {tables?.map((table) => (
                    <SelectItem key={table.id} value={table.tableNumber}>
                      {language === "ar" ? `طاولة ${table.tableNumber}` : `Table ${table.tableNumber}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Customer/Driver Info for Takeaway/Delivery */}
          {(orderType === "takeaway" || orderType === "delivery") && (
            <div className="grid grid-cols-2 gap-2 mb-4">
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={language === "ar" ? "اسم العميل" : "Customer Name"}
              />
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder={language === "ar" ? "رقم الهاتف" : "Phone Number"}
              />
              {orderType === "delivery" && (
                <Input
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder={language === "ar" ? "اسم السائق" : "Driver Name"}
                  className="col-span-2"
                />
              )}
            </div>
          )}

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === "ar" ? "بحث في القائمة..." : "Search menu items..."}
              className="pl-10"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              onClick={() => setSelectedCategory(null)}
              className="whitespace-nowrap"
            >
              {language === "ar" ? "الكل" : "All Items"}
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat.id)}
                className="whitespace-nowrap"
              >
                {language === "ar" && cat.nameAr ? cat.nameAr : cat.name}
              </Button>
            ))}
          </div>

          {/* Menu Items Grid */}
          <ScrollArea className="flex-1">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredItems?.map((item) => (
                <Card
                  key={item.id}
                  className={`cursor-pointer hover:shadow-lg transition-shadow ${!item.isAvailable ? "opacity-50" : ""}`}
                  onClick={() => item.isAvailable && addToCart(item)}
                >
                  <CardContent className="p-4">
                    <div className="aspect-square bg-slate-100 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <UtensilsCrossed className="h-8 w-8 text-slate-400" />
                      )}
                    </div>
                    <h3 className="font-medium truncate">
                      {language === "ar" && item.nameAr ? item.nameAr : item.name}
                    </h3>
                    <p className="text-lg font-bold text-indigo-600 mt-1">
                      {parseFloat(item.price).toFixed(2)} JOD
                    </p>
                    {!item.isAvailable && (
                      <Badge variant="secondary" className="mt-1">
                        {language === "ar" ? "غير متوفر" : "Unavailable"}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
              {(!filteredItems || filteredItems.length === 0) && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "ar" ? "لا توجد أصناف" : "No menu items found"}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Side - Cart */}
        <div className="w-96 bg-white border-l flex flex-col">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                {t("pos.orderItems")}
              </h2>
              <Badge>{orderType}</Badge>
            </div>
            {selectedTable && (
              <p className="text-sm text-muted-foreground mt-1">
                {language === "ar" ? `طاولة: ${selectedTable}` : `Table: ${selectedTable}`}
              </p>
            )}
          </div>

          <ScrollArea className="flex-1 p-4">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{language === "ar" ? "السلة فارغة" : "Cart is empty"}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <p className="font-medium">
                          {language === "ar" && item.nameAr ? item.nameAr : item.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.price.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold text-indigo-600">
                        {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 ml-auto" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      value={item.notes || ""}
                      onChange={(e) => updateItemNotes(item.id, e.target.value)}
                      placeholder={language === "ar" ? "ملاحظات..." : "Notes..."}
                      className="mt-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Order Notes */}
          <div className="p-4 border-t">
            <Textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder={language === "ar" ? "ملاحظات الطلب للمطبخ..." : "Order notes for kitchen..."}
              rows={2}
            />
          </div>

          {/* Totals */}
          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span>{t("pos.subtotal")}</span>
              <span>{subtotal.toFixed(2)} JOD</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>{t("pos.discount")} ({discount}%)</span>
                <span>-{discountAmount.toFixed(2)} JOD</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{t("pos.tax")} (16%)</span>
              <span>{taxAmount.toFixed(2)} JOD</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>{t("pos.grandTotal")}</span>
              <span className="text-indigo-600">{total.toFixed(2)} JOD</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={holdOrder} disabled={cart.length === 0}>
                <Pause className="mr-2 h-4 w-4" />
                {language === "ar" ? "احتجاز" : "Hold"}
              </Button>
              <Button variant="outline" onClick={() => setDiscountDialogOpen(true)} disabled={cart.length === 0}>
                <Percent className="mr-2 h-4 w-4" />
                {t("pos.discount")}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={clearCart} disabled={cart.length === 0}>
                <Trash2 className="mr-2 h-4 w-4" />
                {t("pos.clearOrder")}
              </Button>
              <Button 
                onClick={() => setPaymentDialogOpen(true)} 
                disabled={cart.length === 0} 
                className="bg-green-600 hover:bg-green-700"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                {t("pos.payNow")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("pos.payNow")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-muted-foreground">{t("pos.grandTotal")}</p>
              <p className="text-3xl font-bold text-indigo-600">{total.toFixed(2)} JOD</p>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={paymentMethod === "cash" ? "default" : "outline"}
                onClick={() => setPaymentMethod("cash")}
                className="flex flex-col h-20"
              >
                <Banknote className="h-6 w-6 mb-1" />
                {t("pos.cash")}
              </Button>
              <Button
                variant={paymentMethod === "card" ? "default" : "outline"}
                onClick={() => setPaymentMethod("card")}
                className="flex flex-col h-20"
              >
                <CreditCard className="h-6 w-6 mb-1" />
                {t("pos.card")}
              </Button>
              <Button
                variant={paymentMethod === "wallet" ? "default" : "outline"}
                onClick={() => setPaymentMethod("wallet")}
                className="flex flex-col h-20"
              >
                <Wallet className="h-6 w-6 mb-1" />
                Wallet
              </Button>
            </div>
            
            {paymentMethod === "cash" && (
              <div>
                <Label>{language === "ar" ? "المبلغ المستلم" : "Cash Received"}</Label>
                <Input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="0.00"
                  className="text-xl h-12"
                />
                {parseFloat(cashReceived) >= total && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">{language === "ar" ? "الباقي" : "Change"}</p>
                    <p className="text-2xl font-bold text-green-600">{change.toFixed(2)} JOD</p>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button 
              onClick={processPayment}
              disabled={paymentMethod === "cash" && parseFloat(cashReceived || "0") < total}
              className="bg-green-600 hover:bg-green-700"
            >
              <Printer className="mr-2 h-4 w-4" />
              {language === "ar" ? "دفع وطباعة" : "Pay & Print"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discount Dialog */}
      <Dialog open={discountDialogOpen} onOpenChange={setDiscountDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("pos.discount")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{language === "ar" ? "نسبة الخصم %" : "Discount Percentage %"}</Label>
              <Input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                placeholder="0"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((d) => (
                <Button key={d} variant="outline" onClick={() => setDiscount(d)}>
                  {d}%
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDiscount(0); setDiscountDialogOpen(false); }}>
              {language === "ar" ? "إزالة" : "Remove"}
            </Button>
            <Button onClick={() => setDiscountDialogOpen(false)}>
              {language === "ar" ? "تطبيق" : "Apply"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close Shift Dialog */}
      <Dialog open={closeShiftDialogOpen} onOpenChange={setCloseShiftDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("shift.closeShift")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {shiftData && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.startingCash")}</p>
                  <p className="font-bold">{shiftData.openingCash.toFixed(2)} JOD</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.totalSales")}</p>
                  <p className="font-bold">{shiftData.totalSales.toFixed(2)} JOD</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.cashSales")}</p>
                  <p className="font-bold">{shiftData.cashSales.toFixed(2)} JOD</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.cardSales")}</p>
                  <p className="font-bold">{shiftData.cardSales.toFixed(2)} JOD</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "ar" ? "عدد الطلبات" : "Orders Count"}</p>
                  <p className="font-bold">{shiftData.ordersCount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "ar" ? "المتوقع في الصندوق" : "Expected Cash"}</p>
                  <p className="font-bold">{(shiftData.openingCash + shiftData.cashSales).toFixed(2)} JOD</p>
                </div>
              </div>
            )}
            
            <div>
              <Label>{t("shift.endingCash")}</Label>
              <Input
                type="number"
                value={closingCash}
                onChange={(e) => setClosingCash(e.target.value)}
                placeholder="0.00"
                className="text-xl h-12"
              />
            </div>
            
            {closingCash && shiftData && (
              <div className={`p-4 rounded-lg ${
                parseFloat(closingCash) - (shiftData.openingCash + shiftData.cashSales) >= 0 
                  ? "bg-green-50" 
                  : "bg-red-50"
              }`}>
                <p className="text-sm text-muted-foreground">{t("shift.difference")}</p>
                <p className={`text-2xl font-bold ${
                  parseFloat(closingCash) - (shiftData.openingCash + shiftData.cashSales) >= 0 
                    ? "text-green-600" 
                    : "text-red-600"
                }`}>
                  {(parseFloat(closingCash) - (shiftData.openingCash + shiftData.cashSales)).toFixed(2)} JOD
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseShiftDialogOpen(false)}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={closeShift} variant="destructive">
              <LogOut className="mr-2 h-4 w-4" />
              {t("shift.closeShift")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("receipt.title")}</DialogTitle>
          </DialogHeader>
          <div ref={receiptRef} className="p-4 bg-white text-black font-mono text-sm border rounded">
            {/* Logo */}
            {restaurantSettings?.logo && (
              <img src={restaurantSettings.logo} alt="Logo" className="logo mx-auto mb-2 max-w-[100px]" />
            )}
            
            <div className="text-center mb-4">
              <h2 className="text-lg font-bold">{restaurantSettings?.name || "Electro-Vision"}</h2>
              <p className="text-xs">{restaurantSettings?.address || "Restaurant Management System"}</p>
              {restaurantSettings?.phone && <p className="text-xs">{restaurantSettings.phone}</p>}
            </div>
            
            <div className="border-t border-dashed border-gray-400 my-2" />
            
            <div className="space-y-1 text-xs">
              <p>{t("receipt.orderNo")}: {lastOrder?.orderNumber}</p>
              <p>{t("common.date")}: {new Date().toLocaleString()}</p>
              <p>{language === "ar" ? "النوع" : "Type"}: {lastOrder?.type}</p>
              {lastOrder?.table && <p>{language === "ar" ? "طاولة" : "Table"}: {lastOrder.table}</p>}
              {lastOrder?.customerName && <p>{language === "ar" ? "العميل" : "Customer"}: {lastOrder.customerName}</p>}
              {lastOrder?.driverName && <p>{language === "ar" ? "السائق" : "Driver"}: {lastOrder.driverName}</p>}
            </div>
            
            <div className="border-t border-dashed border-gray-400 my-2" />
            
            <div className="space-y-1 text-xs">
              {lastOrder?.items.map((item: CartItem, index: number) => (
                <div key={index} className="flex justify-between">
                  <span>{item.quantity}x {language === "ar" && item.nameAr ? item.nameAr : item.name}</span>
                  <span>{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t border-dashed border-gray-400 my-2" />
            
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>{t("pos.subtotal")}:</span>
                <span>{lastOrder?.subtotal.toFixed(2)}</span>
              </div>
              {lastOrder?.discount > 0 && (
                <div className="flex justify-between">
                  <span>{t("pos.discount")}:</span>
                  <span>-{lastOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t("pos.tax")} (16%):</span>
                <span>{lastOrder?.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>{t("pos.grandTotal")}:</span>
                <span>{lastOrder?.total.toFixed(2)} JOD</span>
              </div>
            </div>
            
            <div className="border-t border-dashed border-gray-400 my-2" />
            
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>{language === "ar" ? "طريقة الدفع" : "Payment"}:</span>
                <span>{lastOrder?.paymentMethod}</span>
              </div>
              {lastOrder?.paymentMethod === "cash" && (
                <>
                  <div className="flex justify-between">
                    <span>{language === "ar" ? "المستلم" : "Received"}:</span>
                    <span>{lastOrder?.cashReceived.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{language === "ar" ? "الباقي" : "Change"}:</span>
                    <span>{lastOrder?.change.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
            
            <div className="border-t border-dashed border-gray-400 my-2" />
            
            {/* Notes are NOT shown on customer receipt - only on kitchen display */}
            
            <p className="text-center text-xs">{t("receipt.thankYou")}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptDialogOpen(false)}>
              {language === "ar" ? "إغلاق" : "Close"}
            </Button>
            <Button onClick={printReceipt}>
              <Printer className="mr-2 h-4 w-4" />
              {t("pos.printReceipt")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "سجل الطلبات - الشفت الحالي" : "Order History - Current Shift"}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-96">
            <div className="space-y-3">
              {orderHistory.map((order, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold">{order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </p>
                        <p className="text-sm">{order.type} {order.table && `- Table ${order.table}`}</p>
                        {order.customerName && <p className="text-sm">{order.customerName}</p>}
                      </div>
                      <div className="text-right">
                        <Badge variant={order.paymentMethod === "cash" ? "default" : "secondary"}>
                          {order.paymentMethod}
                        </Badge>
                        <p className="font-bold text-indigo-600 mt-1">{order.total.toFixed(2)} JOD</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {orderHistory.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "ar" ? "لا توجد طلبات في هذا الشفت" : "No orders in this shift yet"}</p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {shiftData && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.totalSales")}</p>
                  <p className="text-xl font-bold text-indigo-600">{shiftData.totalSales.toFixed(2)} JOD</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "ar" ? "عدد الطلبات" : "Orders"}</p>
                  <p className="text-xl font-bold">{shiftData.ordersCount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("shift.cashSales")}</p>
                  <p className="text-xl font-bold text-green-600">{shiftData.cashSales.toFixed(2)} JOD</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
