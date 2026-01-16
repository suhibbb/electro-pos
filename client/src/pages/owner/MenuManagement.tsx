import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Pencil, Trash2, ImageIcon } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function MenuManagement() {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", nameAr: "", description: "" });
  const [newItem, setNewItem] = useState({
    name: "",
    nameAr: "",
    description: "",
    price: "",
    categoryId: 0,
  });

  const { data: categories, refetch: refetchCategories } = trpc.owner.getCategories.useQuery();
  const { data: menuItems, refetch: refetchItems } = trpc.owner.getMenuItems.useQuery({
    categoryId: selectedCategory || undefined,
  });

  const createCategory = trpc.owner.createCategory.useMutation({
    onSuccess: () => {
      toast.success("Category created successfully");
      setCategoryDialogOpen(false);
      setNewCategory({ name: "", nameAr: "", description: "" });
      refetchCategories();
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteCategory = trpc.owner.deleteCategory.useMutation({
    onSuccess: () => {
      toast.success("Category deleted");
      refetchCategories();
    },
    onError: (error) => toast.error(error.message),
  });

  const createItem = trpc.owner.createMenuItem.useMutation({
    onSuccess: () => {
      toast.success("Item created successfully");
      setItemDialogOpen(false);
      setNewItem({ name: "", nameAr: "", description: "", price: "", categoryId: 0 });
      refetchItems();
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteItem = trpc.owner.deleteMenuItem.useMutation({
    onSuccess: () => {
      toast.success("Item deleted");
      refetchItems();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleCreateCategory = () => {
    if (!newCategory.name) {
      toast.error("Category name is required");
      return;
    }
    createCategory.mutate(newCategory);
  };

  const handleCreateItem = () => {
    if (!newItem.name || !newItem.price || !newItem.categoryId) {
      toast.error("Name, price, and category are required");
      return;
    }
    createItem.mutate({
      ...newItem,
      price: parseFloat(newItem.price),
    });
  };

  return (
    <OwnerLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Menu Management</h1>
            <p className="text-muted-foreground">Manage your restaurant's menu categories and items</p>
          </div>
        </div>

        <Tabs defaultValue="categories">
          <TabsList>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="items">Menu Items</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Category</DialogTitle>
                    <DialogDescription>Create a new menu category</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Category Name (English)</Label>
                      <Input
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        placeholder="e.g., Main Dishes"
                      />
                    </div>
                    <div>
                      <Label>Category Name (Arabic)</Label>
                      <Input
                        value={newCategory.nameAr}
                        onChange={(e) => setNewCategory({ ...newCategory, nameAr: e.target.value })}
                        placeholder="e.g., الأطباق الرئيسية"
                        dir="rtl"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                        placeholder="Optional description"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateCategory} disabled={createCategory.isPending}>
                      {createCategory.isPending ? "Creating..." : "Create Category"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories?.map((category) => (
                <Card key={category.id} className="relative">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{category.name}</span>
                      <div className="flex gap-2">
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
                    {category.nameAr && (
                      <CardDescription dir="rtl">{category.nameAr}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                      <Switch checked={category.isActive} />
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!categories || categories.length === 0) && (
                <Card className="col-span-full">
                  <CardContent className="py-10 text-center text-muted-foreground">
                    <p>No categories yet. Create your first category to get started.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="items" className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <Button
                  variant={selectedCategory === null ? "default" : "outline"}
                  onClick={() => setSelectedCategory(null)}
                >
                  All Items
                </Button>
                {categories?.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? "default" : "outline"}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
              <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Menu Item</DialogTitle>
                    <DialogDescription>Create a new menu item (price is tax-inclusive)</DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Item Name (English)</Label>
                      <Input
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        placeholder="e.g., Grilled Chicken"
                      />
                    </div>
                    <div>
                      <Label>Item Name (Arabic)</Label>
                      <Input
                        value={newItem.nameAr}
                        onChange={(e) => setNewItem({ ...newItem, nameAr: e.target.value })}
                        placeholder="e.g., دجاج مشوي"
                        dir="rtl"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Description</Label>
                      <Textarea
                        value={newItem.description}
                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                        placeholder="Item description"
                      />
                    </div>
                    <div>
                      <Label>Price (Tax Inclusive)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newItem.price}
                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <Label>Category</Label>
                      <select
                        className="w-full h-10 px-3 rounded-md border"
                        value={newItem.categoryId}
                        onChange={(e) => setNewItem({ ...newItem, categoryId: parseInt(e.target.value) })}
                      >
                        <option value={0}>Select category</option>
                        {categories?.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <Label>Image</Label>
                      <div className="border-2 border-dashed rounded-lg p-8 text-center">
                        <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground mt-2">
                          Click to upload or drag and drop
                        </p>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setItemDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateItem} disabled={createItem.isPending}>
                      {createItem.isPending ? "Creating..." : "Create Item"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="w-12 h-12 bg-slate-100 rounded flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-slate-400" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          {item.nameAr && (
                            <p className="text-sm text-muted-foreground" dir="rtl">
                              {item.nameAr}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {categories?.find((c) => c.id === item.categoryId)?.name || "-"}
                      </TableCell>
                      <TableCell>${item.price}</TableCell>
                      <TableCell>
                        <Switch checked={item.isAvailable} />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon">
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
                      <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                        No menu items yet. Add your first item to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </OwnerLayout>
  );
}
