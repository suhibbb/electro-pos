import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building, Palette, DollarSign, Receipt, ImageIcon, Save } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Settings() {
  const { data: restaurant, refetch } = trpc.owner.getRestaurantProfile.useQuery();

  const [profile, setProfile] = useState({
    name: restaurant?.name || "",
    phone: restaurant?.phone || "",
    address: restaurant?.address || "",
    city: restaurant?.city || "",
    country: restaurant?.country || "",
  });

  const [branding, setBranding] = useState({
    primaryColor: restaurant?.primaryColor || "#3b82f6",
    language: restaurant?.language || "en",
    receiptFooter: restaurant?.receiptFooter || "",
  });

  const [currency, setCurrency] = useState({
    baseCurrency: restaurant?.baseCurrency || "JOD",
    taxPercentage: parseFloat(restaurant?.taxPercentage || "16"),
  });

  const updateProfile = trpc.owner.updateRestaurantProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateBranding = trpc.owner.updateBranding.useMutation({
    onSuccess: () => {
      toast.success("Branding updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateCurrency = trpc.owner.updateCurrencySettings.useMutation({
    onSuccess: () => {
      toast.success("Currency settings updated successfully");
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <OwnerLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Configure your restaurant settings</p>
        </div>

        <Tabs defaultValue="profile">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="currency">Currency & Tax</TabsTrigger>
            <TabsTrigger value="receipt">Receipt</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Restaurant Profile
                </CardTitle>
                <CardDescription>Basic information about your restaurant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Restaurant Name</Label>
                    <Input
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Your Restaurant Name"
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+962 7 1234 5678"
                    />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Select
                      value={profile.country}
                      onValueChange={(value) => setProfile({ ...profile, country: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Jordan">Jordan</SelectItem>
                        <SelectItem value="Saudi Arabia">Saudi Arabia</SelectItem>
                        <SelectItem value="UAE">UAE</SelectItem>
                        <SelectItem value="Egypt">Egypt</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>City</Label>
                    <Input
                      value={profile.city}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                      placeholder="City"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>Address</Label>
                    <Textarea
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      placeholder="Full address"
                    />
                  </div>
                </div>
                <Button
                  onClick={() => updateProfile.mutate(profile)}
                  disabled={updateProfile.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateProfile.isPending ? "Saving..." : "Save Profile"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Branding
                </CardTitle>
                <CardDescription>Customize your restaurant's look and feel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>Restaurant Logo</Label>
                  <div className="mt-2 border-2 border-dashed rounded-lg p-8 text-center">
                    <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mt-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">PNG, JPG up to 2MB</p>
                  </div>
                </div>

                <div>
                  <Label>Primary Color</Label>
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
                            className="w-10 h-10 rounded-lg border-2"
                            style={{ backgroundColor: color }}
                            onClick={() => setBranding({ ...branding, primaryColor: color })}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Language</Label>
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
                  {updateBranding.isPending ? "Saving..." : "Save Branding"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="currency">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Currency & Tax Settings
                </CardTitle>
                <CardDescription>Configure pricing and tax settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>Base Currency</Label>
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
                      <SelectItem value="JOD">JOD - Jordanian Dinar</SelectItem>
                      <SelectItem value="SAR">SAR - Saudi Riyal</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>VAT/Tax Percentage</Label>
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
                    All menu prices are tax-inclusive. This percentage is used for internal
                    accounting.
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900">Tax-Inclusive Pricing</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    When you set a menu item price of 10.00 {currency.baseCurrency} with{" "}
                    {currency.taxPercentage}% tax:
                  </p>
                  <ul className="text-sm text-blue-700 mt-2 space-y-1">
                    <li>
                      • Customer pays:{" "}
                      <strong>10.00 {currency.baseCurrency}</strong>
                    </li>
                    <li>
                      • Net amount:{" "}
                      <strong>
                        {(10 / (1 + currency.taxPercentage / 100)).toFixed(2)}{" "}
                        {currency.baseCurrency}
                      </strong>
                    </li>
                    <li>
                      • Tax amount:{" "}
                      <strong>
                        {(10 - 10 / (1 + currency.taxPercentage / 100)).toFixed(2)}{" "}
                        {currency.baseCurrency}
                      </strong>
                    </li>
                  </ul>
                </div>

                <Button
                  onClick={() => updateCurrency.mutate(currency)}
                  disabled={updateCurrency.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateCurrency.isPending ? "Saving..." : "Save Currency Settings"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="receipt">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Receipt Settings
                </CardTitle>
                <CardDescription>Customize your printed receipts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Receipt Footer Text</Label>
                  <Textarea
                    value={branding.receiptFooter}
                    onChange={(e) => setBranding({ ...branding, receiptFooter: e.target.value })}
                    placeholder="Thank you for dining with us! Visit us again."
                    rows={3}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    This text will appear at the bottom of all printed receipts
                  </p>
                </div>

                <div className="border rounded-lg p-4 bg-white">
                  <h4 className="font-medium mb-4 text-center">Receipt Preview</h4>
                  <div className="font-mono text-sm space-y-2 text-center">
                    <p className="font-bold">{profile.name || "Restaurant Name"}</p>
                    <p className="text-xs">{profile.address || "Address"}</p>
                    <p className="text-xs">{profile.phone || "Phone"}</p>
                    <hr className="my-2" />
                    <p className="text-xs">Order #12345</p>
                    <p className="text-xs">Date: {new Date().toLocaleDateString()}</p>
                    <hr className="my-2" />
                    <div className="text-left px-4">
                      <p>1x Item Name ........... 10.00</p>
                      <p>2x Another Item ........ 15.00</p>
                    </div>
                    <hr className="my-2" />
                    <p className="font-bold">Total: 25.00 {currency.baseCurrency}</p>
                    <hr className="my-2" />
                    <p className="text-xs italic">{branding.receiptFooter || "Thank you!"}</p>
                  </div>
                </div>

                <Button
                  onClick={() => updateBranding.mutate(branding)}
                  disabled={updateBranding.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateBranding.isPending ? "Saving..." : "Save Receipt Settings"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </OwnerLayout>
  );
}
