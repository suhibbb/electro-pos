import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, ImageIcon, UtensilsCrossed, Tag } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function MenuManagement() {
  const { language, isRTL } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editItemDialogOpen, setEditItemDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", nameAr: "", description: "" });
  const [newItem, setNewItem] = useState({
    name: "",
    nameAr: "",
    description: "",
    descriptionAr: "",
    price: "",
    categoryId: 0,
  });
  const [editingItem, setEditingItem] = useState<any>(null);

  const { data: categories, refetch: refetchCategories } = trpc.owner.getCategories.useQuery();
  const { data: menuItems, refetch: refetchItems } = trpc.owner.getMenuItems.useQuery({
    categoryId: selectedCategory || undefined,
  });

  const createCategory = trpc.owner.createCategory.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم إنشاء الفئة بنجاح" : "Category created successfully");
      setCategoryDialogOpen(false);
      setNewCategory({ name: "", nameAr: "", description: "" });
      refetchCategories();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteCategory = trpc.owner.deleteCategory.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم حذف الفئة" : "Category deleted");
      refetchCategories();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const createItem = trpc.owner.createMenuItem.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم إنشاء الصنف بنجاح" : "Item created successfully");
      setItemDialogOpen(false);
      setNewItem({ name: "", nameAr: "", description: "", descriptionAr: "", price: "", categoryId: 0 });
      refetchItems();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const updateItem = trpc.owner.updateMenuItem.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم تحديث الصنف" : "Item updated");
      setEditItemDialogOpen(false);
      setEditingItem(null);
      refetchItems();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteItem = trpc.owner.deleteMenuItem.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم حذف الصنف" : "Item deleted");
      refetchItems();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const toggleItemAvailability = trpc.owner.toggleMenuItemAvailability.useMutation({
    onSuccess: () => {
      refetchItems();
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleCreateCategory = () => {
    if (!newCategory.name) {
      toast.error(language === "ar" ? "اسم الفئة مطلوب" : "Category name is required");
      return;
    }
    createCategory.mutate(newCategory);
  };

  const handleCreateItem = () => {
    if (!newItem.name || !newItem.price || !newItem.categoryId) {
      toast.error(language === "ar" ? "الاسم والسعر والفئة مطلوبة" : "Name, price, and category are required");
      return;
    }
    createItem.mutate({
      ...newItem,
      price: parseFloat(newItem.price),
    });
  };

  const handleEditItem = (item: any) => {
    setEditingItem({
      ...item,
      price: item.price.toString(),
    });
    setEditItemDialogOpen(true);
  };

  const handleUpdateItem = () => {
    if (!editingItem) return;
    updateItem.mutate({
      id: editingItem.id,
      name: editingItem.name,
      nameAr: editingItem.nameAr,
      description: editingItem.description,
      price: parseFloat(editingItem.price),
      categoryId: editingItem.categoryId,
    });
  };

  // Calculate tax from price (16% tax-inclusive)
  const calculateTax = (price: number) => {
    return price * 0.16 / 1.16;
  };

  const calculatePriceBeforeTax = (price: number) => {
    return price / 1.16;
  };

  return (
    <OwnerLayout>
      <div className={`p-6 space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <UtensilsCrossed className="h-8 w-8" />
              {language === "ar" ? "إدارة القائمة" : "Menu Management"}
            </h1>
            <p className="text-muted-foreground">
              {language === "ar" ? "إدارة فئات وأصناف قائمة مطعمك" : "Manage your restaurant's menu categories and items"}
            </p>
          </div>
        </div>

        <Tabs defaultValue="categories">
          <TabsList>
            <TabsTrigger value="categories">{language === "ar" ? "الفئات" : "Categories"}</TabsTrigger>
            <TabsTrigger value="items">{language === "ar" ? "الأصناف" : "Menu Items"}</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    {language === "ar" ? "إضافة فئة" : "Add Category"}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{language === "ar" ? "إضافة فئة جديدة" : "Add New Category"}</DialogTitle>
                    <DialogDescription>{language === "ar" ? "إنشاء فئة قائمة جديدة" : "Create a new menu category"}</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>{language === "ar" ? "اسم الفئة (إنجليزي)" : "Category Name (English)"}</Label>
                      <Input
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        placeholder="e.g., Main Dishes"
                      />
                    </div>
                    <div>
                      <Label>{language === "ar" ? "اسم الفئة (عربي)" : "Category Name (Arabic)"}</Label>
                      <Input
                        value={newCategory.nameAr}
                        onChange={(e) => setNewCategory({ ...newCategory, nameAr: e.target.value })}
                        placeholder="مثال: الأطباق الرئيسية"
                        dir="rtl"
                      />
                    </div>
                    <div>
                      <Label>{language === "ar" ? "الوصف" : "Description"}</Label>
                      <Textarea
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                        placeholder={language === "ar" ? "وصف اختياري" : "Optional description"}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                      {language === "ar" ? "إلغاء" : "Cancel"}
                    </Button>
                    <Button onClick={handleCreateCategory} disabled={createCategory.isPending}>
                      {createCategory.isPending 
                        ? (language === "ar" ? "جاري الإنشاء..." : "Creating...") 
                        : (language === "ar" ? "إنشاء الفئة" : "Create Category")
                      }
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories?.map((category) => (
                <Card key={category.id} className="relative hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tag className="h-5 w-5 text-indigo-500" />
                        <span>{language === "ar" && category.nameAr ? category.nameAr : category.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCategory.mutate({ id: category.id })}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </CardTitle>
                    {category.nameAr && language !== "ar" && (
                      <CardDescription dir="rtl">{category.nameAr}</CardDescription>
                    )}
                    {category.name && language === "ar" && (
                      <CardDescription>{category.name}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive 
                          ? (language === "ar" ? "نشط" : "Active") 
                          : (language === "ar" ? "غير نشط" : "Inactive")
                        }
                      </Badge>
                      <Switch checked={category.isActive} />
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!categories || categories.length === 0) && (
                <Card className="col-span-full">
                  <CardContent className="py-10 text-center text-muted-foreground">
                    <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{language === "ar" ? "لا توجد فئات بعد. أنشئ فئتك الأولى للبدء." : "No categories yet. Create your first category to get started."}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="items" className="space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedCategory === null ? "default" : "outline"}
                  onClick={() => setSelectedCategory(null)}
                >
                  {language === "ar" ? "جميع الأصناف" : "All Items"}
                </Button>
                {categories?.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? "default" : "outline"}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {language === "ar" && cat.nameAr ? cat.nameAr : cat.name}
                  </Button>
                ))}
              </div>
              <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    {language === "ar" ? "إضافة صنف" : "Add Item"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{language === "ar" ? "إضافة صنف جديد" : "Add New Menu Item"}</DialogTitle>
                    <DialogDescription>
                      {language === "ar" ? "إنشاء صنف قائمة جديد (السعر شامل الضريبة)" : "Create a new menu item (price is tax-inclusive)"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{language === "ar" ? "اسم الصنف (إنجليزي)" : "Item Name (English)"}</Label>
                      <Input
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        placeholder="e.g., Grilled Chicken"
                      />
                    </div>
                    <div>
                      <Label>{language === "ar" ? "اسم الصنف (عربي)" : "Item Name (Arabic)"}</Label>
                      <Input
                        value={newItem.nameAr}
                        onChange={(e) => setNewItem({ ...newItem, nameAr: e.target.value })}
                        placeholder="مثال: دجاج مشوي"
                        dir="rtl"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>{language === "ar" ? "الوصف" : "Description"}</Label>
                      <Textarea
                        value={newItem.description}
                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                        placeholder={language === "ar" ? "وصف الصنف" : "Item description"}
                      />
                    </div>
                    <div>
                      <Label>{language === "ar" ? "السعر (شامل الضريبة)" : "Price (Tax Inclusive)"}</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newItem.price}
                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                        placeholder="0.00"
                      />
                      {newItem.price && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {language === "ar" ? "الضريبة" : "Tax"}: {calculateTax(parseFloat(newItem.price)).toFixed(2)} JOD | 
                          {language === "ar" ? " قبل الضريبة" : " Before tax"}: {calculatePriceBeforeTax(parseFloat(newItem.price)).toFixed(2)} JOD
                        </p>
                      )}
                    </div>
                    <div>
                      <Label>{language === "ar" ? "الفئة" : "Category"}</Label>
                      <Select 
                        value={newItem.categoryId.toString()} 
                        onValueChange={(v) => setNewItem({ ...newItem, categoryId: parseInt(v) })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={language === "ar" ? "اختر الفئة" : "Select category"} />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id.toString()}>
                              {language === "ar" && cat.nameAr ? cat.nameAr : cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label>{language === "ar" ? "الصورة" : "Image"}</Label>
                      <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-slate-50 transition-colors">
                        <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground mt-2">
                          {language === "ar" ? "انقر للتحميل أو اسحب وأفلت" : "Click to upload or drag and drop"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setItemDialogOpen(false)}>
                      {language === "ar" ? "إلغاء" : "Cancel"}
                    </Button>
                    <Button onClick={handleCreateItem} disabled={createItem.isPending}>
                      {createItem.isPending 
                        ? (language === "ar" ? "جاري الإنشاء..." : "Creating...") 
                        : (language === "ar" ? "إنشاء الصنف" : "Create Item")
                      }
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === "ar" ? "الصورة" : "Image"}</TableHead>
                    <TableHead>{language === "ar" ? "الاسم" : "Name"}</TableHead>
                    <TableHead>{language === "ar" ? "الفئة" : "Category"}</TableHead>
                    <TableHead>{language === "ar" ? "السعر" : "Price"}</TableHead>
                    <TableHead>{language === "ar" ? "الضريبة" : "Tax"}</TableHead>
                    <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{language === "ar" ? "إجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="w-12 h-12 bg-slate-100 rounded flex items-center justify-center overflow-hidden">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="h-6 w-6 text-slate-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {language === "ar" && item.nameAr ? item.nameAr : item.name}
                          </p>
                          {item.nameAr && language !== "ar" && (
                            <p className="text-sm text-muted-foreground" dir="rtl">
                              {item.nameAr}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {categories?.find((c) => c.id === item.categoryId)?.name || "-"}
                      </TableCell>
                      <TableCell className="font-bold text-indigo-600">
                        {parseFloat(item.price).toFixed(2)} JOD
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {calculateTax(parseFloat(item.price)).toFixed(2)} JOD
                      </TableCell>
                      <TableCell>
                        <Switch 
                          checked={item.isAvailable} 
                          onCheckedChange={() => toggleItemAvailability.mutate({ id: item.id })}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteItem.mutate({ id: item.id })}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!menuItems || menuItems.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                        <UtensilsCrossed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>{language === "ar" ? "لا توجد أصناف بعد. أضف صنفك الأول للبدء." : "No menu items yet. Add your first item to get started."}</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Item Dialog */}
      <Dialog open={editItemDialogOpen} onOpenChange={setEditItemDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "تعديل الصنف" : "Edit Menu Item"}</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{language === "ar" ? "اسم الصنف (إنجليزي)" : "Item Name (English)"}</Label>
                <Input
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                />
              </div>
              <div>
                <Label>{language === "ar" ? "اسم الصنف (عربي)" : "Item Name (Arabic)"}</Label>
                <Input
                  value={editingItem.nameAr || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, nameAr: e.target.value })}
                  dir="rtl"
                />
              </div>
              <div className="col-span-2">
                <Label>{language === "ar" ? "الوصف" : "Description"}</Label>
                <Textarea
                  value={editingItem.description || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                />
              </div>
              <div>
                <Label>{language === "ar" ? "السعر (شامل الضريبة)" : "Price (Tax Inclusive)"}</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editingItem.price}
                  onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                />
              </div>
              <div>
                <Label>{language === "ar" ? "الفئة" : "Category"}</Label>
                <Select 
                  value={editingItem.categoryId.toString()} 
                  onValueChange={(v) => setEditingItem({ ...editingItem, categoryId: parseInt(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditItemDialogOpen(false)}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleUpdateItem} disabled={updateItem.isPending}>
              {updateItem.isPending 
                ? (language === "ar" ? "جاري الحفظ..." : "Saving...") 
                : (language === "ar" ? "حفظ التغييرات" : "Save Changes")
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </OwnerLayout>
  );
}
