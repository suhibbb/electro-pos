import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building, Palette, DollarSign, Receipt, ImageIcon, Save, Globe, Upload, Trash2, Eye } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Settings() {
  const { language, setLanguage, isRTL } = useLanguage();
  const { data: restaurant, refetch } = trpc.owner.getRestaurantProfile.useQuery();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({
    name: "",
    nameAr: "",
    phone: "",
    address: "",
    addressAr: "",
    city: "",
    country: "",
  });

  const [branding, setBranding] = useState({
    primaryColor: "#3b82f6",
    language: "en" as "en" | "ar",
    logoUrl: "",
  });

  const [currency, setCurrency] = useState({
    baseCurrency: "JOD" as "JOD" | "SAR" | "EUR",
    taxPercentage: 16,
  });

  const [receiptSettings, setReceiptSettings] = useState({
    showLogo: true,
    showAddress: true,
    showPhone: true,
    showTaxNumber: true,
    footerText: "",
    footerTextAr: "",
    taxNumber: "",
  });

  // Update state when restaurant data loads
  useEffect(() => {
    if (restaurant) {
      setProfile({
        name: restaurant.name || "",
        nameAr: "",
        phone: restaurant.phone || "",
        address: restaurant.address || "",
        addressAr: "",
        city: restaurant.city || "",
        country: restaurant.country || "",
      });
      setBranding({
        primaryColor: restaurant.primaryColor || "#3b82f6",
        language: (restaurant.language as "en" | "ar") || "en",
        logoUrl: restaurant.logo || "",
      });
      setCurrency({
        baseCurrency: (restaurant.baseCurrency as "JOD" | "SAR" | "EUR") || "JOD",
        taxPercentage: parseFloat(restaurant.taxPercentage || "16"),
      });
      setReceiptSettings({
        showLogo: true,
        showAddress: true,
        showPhone: true,
        showTaxNumber: true,
        footerText: restaurant.receiptFooter || "",
        footerTextAr: "",
        taxNumber: "",
      });
    }
  }, [restaurant]);

  const updateProfile = trpc.owner.updateRestaurantProfile.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم تحديث الملف الشخصي" : "Profile updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateBranding = trpc.owner.updateBranding.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم تحديث العلامة التجارية" : "Branding updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateCurrency = trpc.owner.updateCurrencySettings.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم تحديث إعدادات العملة" : "Currency settings updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error(language === "ar" ? "حجم الملف يجب أن يكون أقل من 2MB" : "File size must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBranding({ ...branding, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setBranding({ ...branding, logoUrl: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Preview receipt
  const [showReceiptPreview, setShowReceiptPreview] = useState(false);

  return (
    <OwnerLayout>
      <div className={`p-6 space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">
              {language === "ar" ? "الإعدادات" : "Settings"}
            </h1>
            <p className="text-muted-foreground">
              {language === "ar" ? "تكوين إعدادات مطعمك" : "Configure your restaurant settings"}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
          >
            <Globe className="h-4 w-4 mr-1" />
            {language === "en" ? "العربية" : "English"}
          </Button>
        </div>

        <Tabs defaultValue="profile">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">
              {language === "ar" ? "الملف الشخصي" : "Profile"}
            </TabsTrigger>
            <TabsTrigger value="branding">
              {language === "ar" ? "العلامة التجارية" : "Branding"}
            </TabsTrigger>
            <TabsTrigger value="currency">
              {language === "ar" ? "العملة والضريبة" : "Currency & Tax"}
            </TabsTrigger>
            <TabsTrigger value="receipt">
              {language === "ar" ? "الفاتورة" : "Receipt"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  {language === "ar" ? "ملف المطعم" : "Restaurant Profile"}
                </CardTitle>
                <CardDescription>
                  {language === "ar" ? "المعلومات الأساسية عن مطعمك" : "Basic information about your restaurant"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{language === "ar" ? "اسم المطعم (إنجليزي)" : "Restaurant Name (English)"}</Label>
                    <Input
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Your Restaurant Name"
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "اسم المطعم (عربي)" : "Restaurant Name (Arabic)"}</Label>
                    <Input
                      value={profile.nameAr}
                      onChange={(e) => setProfile({ ...profile, nameAr: e.target.value })}
                      placeholder="اسم المطعم"
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "الهاتف" : "Phone"}</Label>
                    <Input
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+962 7 1234 5678"
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "الدولة" : "Country"}</Label>
                    <Select
                      value={profile.country}
                      onValueChange={(value) => setProfile({ ...profile, country: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={language === "ar" ? "اختر الدولة" : "Select country"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Jordan">{language === "ar" ? "الأردن" : "Jordan"}</SelectItem>
                        <SelectItem value="Saudi Arabia">{language === "ar" ? "السعودية" : "Saudi Arabia"}</SelectItem>
                        <SelectItem value="UAE">{language === "ar" ? "الإمارات" : "UAE"}</SelectItem>
                        <SelectItem value="Egypt">{language === "ar" ? "مصر" : "Egypt"}</SelectItem>
                        <SelectItem value="Other">{language === "ar" ? "أخرى" : "Other"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{language === "ar" ? "المدينة" : "City"}</Label>
                    <Input
                      value={profile.city}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                      placeholder={language === "ar" ? "المدينة" : "City"}
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "العنوان (إنجليزي)" : "Address (English)"}</Label>
                    <Input
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      placeholder="Full address"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>{language === "ar" ? "العنوان (عربي)" : "Address (Arabic)"}</Label>
                    <Input
                      value={profile.addressAr}
                      onChange={(e) => setProfile({ ...profile, addressAr: e.target.value })}
                      placeholder="العنوان الكامل"
                      dir="rtl"
                    />
                  </div>
                </div>
                <Button
                  onClick={() => updateProfile.mutate(profile)}
                  disabled={updateProfile.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateProfile.isPending 
                    ? (language === "ar" ? "جاري الحفظ..." : "Saving...") 
                    : (language === "ar" ? "حفظ الملف الشخصي" : "Save Profile")}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  {language === "ar" ? "العلامة التجارية" : "Branding"}
                </CardTitle>
                <CardDescription>
                  {language === "ar" ? "تخصيص مظهر مطعمك" : "Customize your restaurant's look and feel"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>{language === "ar" ? "شعار المطعم" : "Restaurant Logo"}</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    {language === "ar" 
                      ? "سيظهر هذا الشعار على الفواتير والتقارير" 
                      : "This logo will appear on receipts and reports"}
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  {branding.logoUrl ? (
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-32 border rounded-lg overflow-hidden bg-white flex items-center justify-center">
                        <img 
                          src={branding.logoUrl} 
                          alt="Logo" 
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-1" />
                          {language === "ar" ? "تغيير الشعار" : "Change Logo"}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleRemoveLogo}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {language === "ar" ? "إزالة الشعار" : "Remove Logo"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div 
                      className="mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mt-2">
                        {language === "ar" ? "انقر للتحميل أو اسحب وأفلت" : "Click to upload or drag and drop"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "PNG, JPG حتى 2MB" : "PNG, JPG up to 2MB"}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <Label>{language === "ar" ? "اللون الأساسي" : "Primary Color"}</Label>
                  <div className="flex gap-4 mt-2">
                    <Input
                      type="color"
                      value={branding.primaryColor}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      className="w-20 h-10 p-1"
                    />
                    <Input
                      value={branding.primaryColor}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      placeholder="#3b82f6"
                      className="w-32"
                    />
                    <div className="flex gap-2">
                      {["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"].map(
                        (color) => (
                          <button
                            key={color}
                            className="w-10 h-10 rounded-lg border-2 transition-transform hover:scale-110"
                            style={{ backgroundColor: color, borderColor: branding.primaryColor === color ? "#000" : "transparent" }}
                            onClick={() => setBranding({ ...branding, primaryColor: color })}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>{language === "ar" ? "اللغة الافتراضية" : "Default Language"}</Label>
                  <Select
                    value={branding.language}
                    onValueChange={(value: "en" | "ar") =>
                      setBranding({ ...branding, language: value })
                    }
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ar">العربية (Arabic)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={() => updateBranding.mutate(branding)}
                  disabled={updateBranding.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateBranding.isPending 
                    ? (language === "ar" ? "جاري الحفظ..." : "Saving...") 
                    : (language === "ar" ? "حفظ العلامة التجارية" : "Save Branding")}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="currency">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  {language === "ar" ? "إعدادات العملة والضريبة" : "Currency & Tax Settings"}
                </CardTitle>
                <CardDescription>
                  {language === "ar" ? "تكوين إعدادات التسعير والضرائب" : "Configure pricing and tax settings"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>{language === "ar" ? "العملة الأساسية" : "Base Currency"}</Label>
                  <Select
                    value={currency.baseCurrency}
                    onValueChange={(value: "JOD" | "SAR" | "EUR") =>
                      setCurrency({ ...currency, baseCurrency: value })
                    }
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JOD">JOD - {language === "ar" ? "دينار أردني" : "Jordanian Dinar"}</SelectItem>
                      <SelectItem value="SAR">SAR - {language === "ar" ? "ريال سعودي" : "Saudi Riyal"}</SelectItem>
                      <SelectItem value="EUR">EUR - {language === "ar" ? "يورو" : "Euro"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>{language === "ar" ? "نسبة الضريبة" : "VAT/Tax Percentage"}</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={currency.taxPercentage}
                      onChange={(e) =>
                        setCurrency({ ...currency, taxPercentage: parseFloat(e.target.value) })
                      }
                      className="w-24"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {language === "ar" 
                      ? "جميع الأسعار ستكون شاملة للضريبة" 
                      : "All prices will be tax-inclusive"}
                  </p>
                </div>

                <Button
                  onClick={() => updateCurrency.mutate(currency)}
                  disabled={updateCurrency.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateCurrency.isPending 
                    ? (language === "ar" ? "جاري الحفظ..." : "Saving...") 
                    : (language === "ar" ? "حفظ إعدادات العملة" : "Save Currency Settings")}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="receipt">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    {language === "ar" ? "إعدادات الفاتورة" : "Receipt Settings"}
                  </CardTitle>
                  <CardDescription>
                    {language === "ar" ? "تخصيص مظهر الفاتورة المطبوعة" : "Customize printed receipt appearance"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>{language === "ar" ? "إظهار الشعار" : "Show Logo"}</Label>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "عرض شعار المطعم على الفاتورة" : "Display restaurant logo on receipt"}
                        </p>
                      </div>
                      <Switch
                        checked={receiptSettings.showLogo}
                        onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showLogo: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>{language === "ar" ? "إظهار العنوان" : "Show Address"}</Label>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "عرض عنوان المطعم" : "Display restaurant address"}
                        </p>
                      </div>
                      <Switch
                        checked={receiptSettings.showAddress}
                        onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showAddress: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>{language === "ar" ? "إظهار الهاتف" : "Show Phone"}</Label>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "عرض رقم الهاتف" : "Display phone number"}
                        </p>
                      </div>
                      <Switch
                        checked={receiptSettings.showPhone}
                        onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showPhone: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>{language === "ar" ? "إظهار الرقم الضريبي" : "Show Tax Number"}</Label>
                        <p className="text-sm text-muted-foreground">
                          {language === "ar" ? "عرض الرقم الضريبي" : "Display tax registration number"}
                        </p>
                      </div>
                      <Switch
                        checked={receiptSettings.showTaxNumber}
                        onCheckedChange={(checked) => setReceiptSettings({ ...receiptSettings, showTaxNumber: checked })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>{language === "ar" ? "الرقم الضريبي" : "Tax Number"}</Label>
                    <Input
                      value={receiptSettings.taxNumber}
                      onChange={(e) => setReceiptSettings({ ...receiptSettings, taxNumber: e.target.value })}
                      placeholder={language === "ar" ? "أدخل الرقم الضريبي" : "Enter tax registration number"}
                    />
                  </div>

                  <div>
                    <Label>{language === "ar" ? "نص أسفل الفاتورة (إنجليزي)" : "Receipt Footer (English)"}</Label>
                    <Textarea
                      value={receiptSettings.footerText}
                      onChange={(e) => setReceiptSettings({ ...receiptSettings, footerText: e.target.value })}
                      placeholder={language === "ar" ? "شكراً لزيارتكم!" : "Thank you for visiting!"}
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label>{language === "ar" ? "نص أسفل الفاتورة (عربي)" : "Receipt Footer (Arabic)"}</Label>
                    <Textarea
                      value={receiptSettings.footerTextAr}
                      onChange={(e) => setReceiptSettings({ ...receiptSettings, footerTextAr: e.target.value })}
                      placeholder="شكراً لزيارتكم!"
                      rows={2}
                      dir="rtl"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={() => setShowReceiptPreview(true)} variant="outline">
                      <Eye className="mr-2 h-4 w-4" />
                      {language === "ar" ? "معاينة الفاتورة" : "Preview Receipt"}
                    </Button>
                    <Button>
                      <Save className="mr-2 h-4 w-4" />
                      {language === "ar" ? "حفظ الإعدادات" : "Save Settings"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Receipt Preview */}
              <Card>
                <CardHeader>
                  <CardTitle>{language === "ar" ? "معاينة الفاتورة" : "Receipt Preview"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-white border rounded-lg p-6 font-mono text-sm max-w-[300px] mx-auto shadow-lg">
                    {/* Logo */}
                    {receiptSettings.showLogo && branding.logoUrl && (
                      <div className="text-center mb-4">
                        <img 
                          src={branding.logoUrl} 
                          alt="Logo" 
                          className="h-16 mx-auto object-contain"
                        />
                      </div>
                    )}
                    
                    {/* Restaurant Name */}
                    <div className="text-center font-bold text-lg mb-2">
                      {language === "ar" ? profile.nameAr || profile.name : profile.name}
                    </div>
                    
                    {/* Address */}
                    {receiptSettings.showAddress && (
                      <div className="text-center text-xs text-gray-600 mb-1">
                        {language === "ar" ? profile.addressAr || profile.address : profile.address}
                      </div>
                    )}
                    
                    {/* Phone */}
                    {receiptSettings.showPhone && profile.phone && (
                      <div className="text-center text-xs text-gray-600 mb-1">
                        {language === "ar" ? "هاتف: " : "Tel: "}{profile.phone}
                      </div>
                    )}
                    
                    {/* Tax Number */}
                    {receiptSettings.showTaxNumber && receiptSettings.taxNumber && (
                      <div className="text-center text-xs text-gray-600 mb-2">
                        {language === "ar" ? "الرقم الضريبي: " : "Tax No: "}{receiptSettings.taxNumber}
                      </div>
                    )}
                    
                    <div className="border-t border-dashed my-3"></div>
                    
                    {/* Order Info */}
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span>{language === "ar" ? "رقم الطلب:" : "Order #:"}</span>
                        <span>ORD-001</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === "ar" ? "التاريخ:" : "Date:"}</span>
                        <span>{new Date().toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === "ar" ? "الكاشير:" : "Cashier:"}</span>
                        <span>Ahmad</span>
                      </div>
                    </div>
                    
                    <div className="border-t border-dashed my-3"></div>
                    
                    {/* Items */}
                    <div className="text-xs space-y-2">
                      <div className="flex justify-between">
                        <span>2x Burger</span>
                        <span>10.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>1x Fries</span>
                        <span>3.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>2x Pepsi</span>
                        <span>2.00</span>
                      </div>
                    </div>
                    
                    <div className="border-t border-dashed my-3"></div>
                    
                    {/* Totals */}
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span>{language === "ar" ? "المجموع الفرعي:" : "Subtotal:"}</span>
                        <span>15.00 {currency.baseCurrency}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === "ar" ? "الضريبة" : "Tax"} ({currency.taxPercentage}%):</span>
                        <span>{(15 * currency.taxPercentage / 100).toFixed(2)} {currency.baseCurrency}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm mt-2">
                        <span>{language === "ar" ? "الإجمالي:" : "Total:"}</span>
                        <span>{(15 * (1 + currency.taxPercentage / 100)).toFixed(2)} {currency.baseCurrency}</span>
                      </div>
                    </div>
                    
                    <div className="border-t border-dashed my-3"></div>
                    
                    {/* Footer */}
                    <div className="text-center text-xs text-gray-600">
                      {language === "ar" 
                        ? receiptSettings.footerTextAr || "شكراً لزيارتكم!" 
                        : receiptSettings.footerText || "Thank you for visiting!"}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </OwnerLayout>
  );
}
