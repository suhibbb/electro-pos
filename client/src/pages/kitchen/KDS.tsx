import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bell,
  LogOut,
  RefreshCw,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface OrderItem {
  id: number;
  name: string;
  nameAr?: string;
  quantity: number;
  notes?: string;
  modifiers?: string[];
}

interface KitchenOrder {
  id: string;
  orderNumber: string;
  type: "dine-in" | "takeaway" | "delivery";
  table?: string;
  items: OrderItem[];
  status: "new" | "preparing" | "ready" | "served";
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  notes?: string;
}

const demoOrders: KitchenOrder[] = [
  {
    id: "1",
    orderNumber: "001",
    type: "dine-in",
    table: "T5",
    items: [
      { id: 1, name: "Chicken Burger", nameAr: "برجر دجاج", quantity: 2, notes: "No onions" },
      { id: 2, name: "French Fries", nameAr: "بطاطا مقلية", quantity: 2 },
      { id: 3, name: "Cola", nameAr: "كولا", quantity: 2 },
    ],
    status: "new",
    createdAt: new Date(Date.now() - 5 * 60000),
    notes: "Customer allergic to nuts",
  },
  {
    id: "2",
    orderNumber: "002",
    type: "takeaway",
    items: [
      { id: 4, name: "Margherita Pizza", nameAr: "بيتزا مارغريتا", quantity: 1 },
      { id: 5, name: "Caesar Salad", nameAr: "سلطة سيزر", quantity: 1 },
    ],
    status: "preparing",
    createdAt: new Date(Date.now() - 10 * 60000),
    startedAt: new Date(Date.now() - 3 * 60000),
  },
  {
    id: "3",
    orderNumber: "003",
    type: "delivery",
    items: [
      { id: 6, name: "Shawarma Plate", nameAr: "صحن شاورما", quantity: 3 },
      { id: 7, name: "Hummus", nameAr: "حمص", quantity: 2 },
      { id: 8, name: "Falafel", nameAr: "فلافل", quantity: 1 },
    ],
    status: "ready",
    createdAt: new Date(Date.now() - 15 * 60000),
    startedAt: new Date(Date.now() - 12 * 60000),
    completedAt: new Date(Date.now() - 2 * 60000),
    notes: "Driver: Ahmad",
  },
];

export default function KitchenKDS() {
  const [, setLocation] = useLocation();
  const { language, setLanguage, isRTL } = useLanguage();
  const [orders, setOrders] = useState<KitchenOrder[]>(demoOrders);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const getElapsedTime = (date: Date) => {
    const diff = Math.floor((Date.now() - date.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const getUrgencyColor = (createdAt: Date, status: string) => {
    if (status === "ready" || status === "served") return "border-green-500";
    const minutes = Math.floor((Date.now() - createdAt.getTime()) / 60000);
    if (minutes > 15) return "border-red-500 animate-pulse";
    if (minutes > 10) return "border-orange-500";
    if (minutes > 5) return "border-yellow-500";
    return "border-blue-500";
  };

  const updateOrderStatus = (orderId: string, newStatus: KitchenOrder["status"]) => {
    setOrders(
      orders.map((order) => {
        if (order.id === orderId) {
          const updated = { ...order, status: newStatus };
          if (newStatus === "preparing" && !order.startedAt) {
            updated.startedAt = new Date();
          }
          if (newStatus === "ready" && !order.completedAt) {
            updated.completedAt = new Date();
          }
          return updated;
        }
        return order;
      })
    );
    const orderNum = orders.find((o) => o.id === orderId)?.orderNumber;
    const statusText = language === "ar" 
      ? (newStatus === "preparing" ? "قيد التحضير" : newStatus === "ready" ? "جاهز" : "تم التقديم")
      : newStatus;
    toast.success(`${language === "ar" ? "طلب" : "Order"} #${orderNum} → ${statusText}`);
  };

  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const newOrders = orders.filter((o) => o.status === "new");
  const preparingOrders = orders.filter((o) => o.status === "preparing");
  const readyOrders = orders.filter((o) => o.status === "ready");

  const OrderCard = ({ order }: { order: KitchenOrder }) => (
    <Card className={`border-l-4 ${getUrgencyColor(order.createdAt, order.status)}`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">#{order.orderNumber}</CardTitle>
            <div className="flex gap-2 mt-1">
              <Badge variant="outline" className="capitalize">
                {language === "ar" 
                  ? (order.type === "dine-in" ? "محلي" : order.type === "takeaway" ? "سفري" : "توصيل")
                  : order.type
                }
              </Badge>
              {order.table && (
                <Badge variant="secondary">
                  {language === "ar" ? `طاولة ${order.table}` : `Table ${order.table}`}
                </Badge>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono">{getElapsedTime(order.createdAt)}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-start p-2 bg-slate-50 rounded">
              <div>
                <span className="font-medium">
                  {item.quantity}x {language === "ar" && item.nameAr ? item.nameAr : item.name}
                </span>
                {item.notes && (
                  <p className="text-sm text-orange-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {item.notes}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {order.notes && (
          <div className="mb-4 p-2 bg-yellow-100 rounded border border-yellow-300">
            <p className="text-sm font-medium text-yellow-800">
              📝 {order.notes}
            </p>
          </div>
        )}
        
        <div className="flex gap-2">
          {order.status === "new" && (
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => updateOrderStatus(order.id, "preparing")}>
              {language === "ar" ? "بدء التحضير" : "Start Preparing"}
            </Button>
          )}
          {order.status === "preparing" && (
            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => updateOrderStatus(order.id, "ready")}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {language === "ar" ? "جاهز" : "Mark Ready"}
            </Button>
          )}
          {order.status === "ready" && (
            <Button className="flex-1" variant="outline" onClick={() => updateOrderStatus(order.id, "served")}>
              {language === "ar" ? "تم التقديم" : "Served / Picked Up"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={`h-screen flex flex-col bg-slate-900 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      <header className="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <ChefHat className="h-8 w-8 text-orange-400" />
          <div>
            <h1 className="text-2xl font-bold">
              {language === "ar" ? "شاشة المطبخ" : "Kitchen Display"}
            </h1>
            <p className="text-slate-400 text-sm">Electro-POS</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-400">{newOrders.length}</p>
              <p className="text-slate-400">{language === "ar" ? "جديد" : "New"}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-400">{preparingOrders.length}</p>
              <p className="text-slate-400">{language === "ar" ? "قيد التحضير" : "Preparing"}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">{readyOrders.length}</p>
              <p className="text-slate-400">{language === "ar" ? "جاهز" : "Ready"}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-white"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
          >
            <Globe className="h-4 w-4 mr-1" />
            {language === "en" ? "العربية" : "English"}
          </Button>
          <Button variant="ghost" size="icon" className="text-white" onClick={() => setSoundEnabled(!soundEnabled)}>
            <Bell className={`h-5 w-5 ${soundEnabled ? "text-green-400" : "text-slate-500"}`} />
          </Button>
          <Button variant="ghost" size="icon" className="text-white" onClick={() => toast.info(language === "ar" ? "جاري التحديث..." : "Refreshing...")}>
            <RefreshCw className="h-5 w-5" />
          </Button>
          <Button variant="ghost" className="text-white" onClick={() => setLocation("/login")}>
            <LogOut className="mr-2 h-4 w-4" />
            {language === "ar" ? "خروج" : "Exit"}
          </Button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-3 gap-4 p-4 overflow-hidden">
        <div className="flex flex-col">
          <div className="bg-blue-600 text-white px-4 py-2 rounded-t-lg flex items-center justify-between">
            <h2 className="font-bold text-lg">{language === "ar" ? "طلبات جديدة" : "NEW ORDERS"}</h2>
            <Badge variant="secondary" className="bg-white text-blue-600">{newOrders.length}</Badge>
          </div>
          <ScrollArea className="flex-1 bg-slate-800 rounded-b-lg p-3">
            <div className="space-y-3">
              {newOrders.map((order) => (<OrderCard key={order.id} order={order} />))}
              {newOrders.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "ar" ? "لا توجد طلبات جديدة" : "No new orders"}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="flex flex-col">
          <div className="bg-yellow-600 text-white px-4 py-2 rounded-t-lg flex items-center justify-between">
            <h2 className="font-bold text-lg">{language === "ar" ? "قيد التحضير" : "PREPARING"}</h2>
            <Badge variant="secondary" className="bg-white text-yellow-600">{preparingOrders.length}</Badge>
          </div>
          <ScrollArea className="flex-1 bg-slate-800 rounded-b-lg p-3">
            <div className="space-y-3">
              {preparingOrders.map((order) => (<OrderCard key={order.id} order={order} />))}
              {preparingOrders.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  <ChefHat className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "ar" ? "لا يوجد شيء قيد التحضير" : "Nothing being prepared"}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="flex flex-col">
          <div className="bg-green-600 text-white px-4 py-2 rounded-t-lg flex items-center justify-between">
            <h2 className="font-bold text-lg">{language === "ar" ? "جاهز" : "READY"}</h2>
            <Badge variant="secondary" className="bg-white text-green-600">{readyOrders.length}</Badge>
          </div>
          <ScrollArea className="flex-1 bg-slate-800 rounded-b-lg p-3">
            <div className="space-y-3">
              {readyOrders.map((order) => (<OrderCard key={order.id} order={order} />))}
              {readyOrders.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "ar" ? "لا توجد طلبات جاهزة" : "No orders ready"}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
