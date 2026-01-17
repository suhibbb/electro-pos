import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  BarChart3, Users, UtensilsCrossed, DollarSign, TrendingUp, AlertCircle, 
  Building2, Clock, ShoppingCart, CreditCard, Banknote, Globe, RefreshCw,
  ChefHat, Truck, Package
} from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";
import { useState, useEffect } from "react";

export default function OwnerDashboard() {
  const { language, setLanguage, isRTL } = useLanguage();
  const { data: stats, refetch: refetchStats } = trpc.owner.getDashboardStats.useQuery();
  const { data: recentOrders, refetch: refetchOrders } = trpc.owner.getRecentOrders.useQuery();
  const { data: todaySales, refetch: refetchSales } = trpc.owner.getTodaySales.useQuery();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetchStats();
      refetchOrders();
      refetchSales();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchStats(), refetchOrders(), refetchSales()]);
    setIsRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return `${amount?.toFixed(2) || "0.00"} JOD`;
  };

  return (
    <OwnerLayout>
      <div className={`p-6 space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {language === "ar" ? "لوحة التحكم" : "Dashboard"}
            </h1>
            <p className="text-muted-foreground">
              {language === "ar" ? "مرحباً بك! إليك نظرة عامة على مطعمك" : "Welcome back! Here's your restaurant overview"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            >
              <Globe className="h-4 w-4 mr-1" />
              {language === "en" ? "العربية" : "English"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
              {language === "ar" ? "تحديث" : "Refresh"}
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-green-700">
                {language === "ar" ? "مبيعات اليوم" : "Today's Sales"}
              </CardDescription>
              <CardTitle className="text-3xl text-green-800">
                {formatCurrency(todaySales?.totalSales || stats?.totalSales || 0)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  <span>{todaySales?.ordersCount || 0} {language === "ar" ? "طلب" : "orders"}</span>
                </div>
                <DollarSign className="h-8 w-8 text-green-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-blue-700">
                {language === "ar" ? "مبيعات الكاش" : "Cash Sales"}
              </CardDescription>
              <CardTitle className="text-3xl text-blue-800">
                {formatCurrency(todaySales?.cashSales || 0)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="bg-blue-200 text-blue-800">
                  <Banknote className="h-3 w-3 mr-1" />
                  {language === "ar" ? "نقدي" : "Cash"}
                </Badge>
                <Banknote className="h-8 w-8 text-blue-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-purple-700">
                {language === "ar" ? "مبيعات البطاقة" : "Card Sales"}
              </CardDescription>
              <CardTitle className="text-3xl text-purple-800">
                {formatCurrency(todaySales?.cardSales || 0)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="bg-purple-200 text-purple-800">
                  <CreditCard className="h-3 w-3 mr-1" />
                  {language === "ar" ? "بطاقة" : "Card"}
                </Badge>
                <CreditCard className="h-8 w-8 text-purple-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-orange-700">
                {language === "ar" ? "الطلبات النشطة" : "Active Orders"}
              </CardDescription>
              <CardTitle className="text-3xl text-orange-800">
                {stats?.activeOrders || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="bg-orange-200 text-orange-800">
                  <Clock className="h-3 w-3 mr-1" />
                  {language === "ar" ? "قيد التحضير" : "In Progress"}
                </Badge>
                <ShoppingCart className="h-8 w-8 text-orange-300" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "الموظفون" : "Staff Members"}</CardDescription>
              <CardTitle className="text-2xl">{stats?.staffMembers || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <Users className="h-6 w-6 text-muted-foreground" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "أصناف القائمة" : "Menu Items"}</CardDescription>
              <CardTitle className="text-2xl">{stats?.menuItems || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <UtensilsCrossed className="h-6 w-6 text-muted-foreground" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "الفروع" : "Branches"}</CardDescription>
              <CardTitle className="text-2xl">{stats?.branches || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <Building2 className="h-6 w-6 text-muted-foreground" />
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === "ar" ? "إجراءات سريعة" : "Quick Actions"}</CardTitle>
              <CardDescription>
                {language === "ar" ? "المهام الشائعة لإدارة المطعم" : "Common tasks for restaurant management"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/owner/menu">
                <Button className="w-full justify-start" variant="outline">
                  <UtensilsCrossed className="mr-2 h-4 w-4" />
                  {language === "ar" ? "إضافة صنف للقائمة" : "Add Menu Item"}
                </Button>
              </Link>
              <Link href="/owner/staff">
                <Button className="w-full justify-start" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  {language === "ar" ? "إضافة موظف" : "Add Staff Member"}
                </Button>
              </Link>
              <Link href="/owner/reports">
                <Button className="w-full justify-start" variant="outline">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  {language === "ar" ? "عرض التقارير" : "View Reports"}
                </Button>
              </Link>
              <Link href="/owner/branches">
                <Button className="w-full justify-start" variant="outline">
                  <Building2 className="mr-2 h-4 w-4" />
                  {language === "ar" ? "إدارة الفروع" : "Manage Branches"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{language === "ar" ? "الطلبات الأخيرة" : "Recent Orders"}</CardTitle>
              <CardDescription>
                {language === "ar" ? "آخر طلبات العملاء" : "Latest customer orders"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                {recentOrders && recentOrders.length > 0 ? (
                  <div className="space-y-3">
                    {recentOrders.map((order: any) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${
                            order.orderType === "dine-in" ? "bg-blue-100" :
                            order.orderType === "takeaway" ? "bg-green-100" : "bg-orange-100"
                          }`}>
                            {order.orderType === "dine-in" ? <ChefHat className="h-4 w-4 text-blue-600" /> :
                             order.orderType === "takeaway" ? <Package className="h-4 w-4 text-green-600" /> :
                             <Truck className="h-4 w-4 text-orange-600" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm">#{order.orderNumber}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-indigo-600">{formatCurrency(order.total)}</p>
                          <Badge variant={
                            order.status === "completed" ? "default" :
                            order.status === "preparing" ? "secondary" : "outline"
                          } className="text-xs">
                            {language === "ar" ? (
                              order.status === "completed" ? "مكتمل" :
                              order.status === "preparing" ? "قيد التحضير" : "جديد"
                            ) : order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{language === "ar" ? "لا توجد طلبات حديثة" : "No recent orders"}</p>
                    <p className="text-sm">
                      {language === "ar" 
                        ? "ستظهر الطلبات هنا عند بدء العملاء بالطلب" 
                        : "Orders will appear here once customers start placing them"}
                    </p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>{language === "ar" ? "التنبيهات والإشعارات" : "Alerts & Notifications"}</CardTitle>
            <CardDescription>
              {language === "ar" ? "تحديثات مهمة" : "Important updates"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {language === "ar" ? "تنبيه مخزون منخفض" : "Low Stock Alert"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "تحقق من المخزون" : "Check inventory levels"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {language === "ar" ? "تغيير الشفت" : "Shift Change"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "الشفت المسائي يبدأ خلال ساعتين" : "Evening shift starts in 2 hours"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {language === "ar" ? "أداء جيد" : "Good Performance"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "المبيعات أعلى من المعتاد اليوم" : "Sales are higher than usual today"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </OwnerLayout>
  );
}
