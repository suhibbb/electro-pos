import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Pencil, Trash2, Key, Users, Globe, Building2 } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function StaffManagement() {
  const { language, setLanguage, isRTL } = useLanguage();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [resetPasswordDialog, setResetPasswordDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "cashier" as "cashier" | "kitchen" | "hr",
    branchId: undefined as number | undefined,
  });
  const [editUser, setEditUser] = useState<{
    id: number;
    name: string;
    email: string;
    role: "cashier" | "kitchen" | "hr";
    branchId: number | undefined;
  } | null>(null);

  const { data: users, refetch } = trpc.owner.getRestaurantUsers.useQuery();
  const { data: branches } = trpc.owner.getBranches.useQuery();

  const createUser = trpc.owner.createUser.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم إنشاء الموظف بنجاح" : "Staff member created successfully");
      setDialogOpen(false);
      setNewUser({ name: "", email: "", password: "", role: "cashier", branchId: undefined });
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateUser = trpc.owner.updateUser.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم تحديث الموظف" : "User updated");
      setEditDialogOpen(false);
      setEditUser(null);
      refetch();
    },
    onError: (error) => toast.error(error.message),
  });

  const resetPassword = trpc.owner.resetUserPassword.useMutation({
    onSuccess: () => {
      toast.success(language === "ar" ? "تم إعادة تعيين كلمة المرور" : "Password reset successfully");
      setResetPasswordDialog(false);
      setNewPassword("");
      setSelectedUserId(null);
    },
    onError: (error) => toast.error(error.message),
  });

  const handleCreateUser = () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error(language === "ar" ? "جميع الحقول مطلوبة" : "All fields are required");
      return;
    }
    createUser.mutate(newUser);
  };

  const handleEditUser = () => {
    if (!editUser) return;
    updateUser.mutate({
      id: editUser.id,
      name: editUser.name,
      email: editUser.email,
      role: editUser.role,
      branchId: editUser.branchId,
    });
  };

  const handleResetPassword = () => {
    if (!selectedUserId || !newPassword) {
      toast.error(language === "ar" ? "كلمة المرور مطلوبة" : "Password is required");
      return;
    }
    resetPassword.mutate({ userId: selectedUserId, newPassword });
  };

  const openEditDialog = (user: any) => {
    setEditUser({
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      role: user.role,
      branchId: user.branchId || undefined,
    });
    setEditDialogOpen(true);
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      owner: "bg-purple-100 text-purple-800",
      cashier: "bg-blue-100 text-blue-800",
      kitchen: "bg-orange-100 text-orange-800",
      hr: "bg-green-100 text-green-800",
    };
    const labels: Record<string, { en: string; ar: string }> = {
      owner: { en: "Owner", ar: "مالك" },
      cashier: { en: "Cashier", ar: "كاشير" },
      kitchen: { en: "Kitchen", ar: "مطبخ" },
      hr: { en: "HR", ar: "موارد بشرية" },
    };
    return <Badge className={colors[role] || "bg-gray-100"}>{labels[role]?.[language] || role}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
      pending: "bg-yellow-100 text-yellow-800",
    };
    const labels: Record<string, { en: string; ar: string }> = {
      active: { en: "Active", ar: "نشط" },
      inactive: { en: "Inactive", ar: "غير نشط" },
      pending: { en: "Pending", ar: "معلق" },
    };
    return <Badge className={colors[status] || "bg-gray-100"}>{labels[status]?.[language] || status}</Badge>;
  };

  // Filter out owner from the list (owners manage themselves)
  const staffMembers = users?.filter((u) => u.role !== "owner") || [];

  return (
    <OwnerLayout>
      <div className={`p-6 space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">
              {language === "ar" ? "إدارة الموظفين" : "Staff Management"}
            </h1>
            <p className="text-muted-foreground">
              {language === "ar" ? "إدارة موظفي مطعمك" : "Manage your restaurant's employees"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            >
              <Globe className="h-4 w-4 mr-1" />
              {language === "en" ? "العربية" : "English"}
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  {language === "ar" ? "إضافة موظف" : "Add Staff Member"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {language === "ar" ? "إضافة موظف جديد" : "Add New Staff Member"}
                  </DialogTitle>
                  <DialogDescription>
                    {language === "ar" ? "إنشاء حساب موظف جديد" : "Create a new employee account"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>{language === "ar" ? "الاسم الكامل" : "Full Name"}</Label>
                    <Input
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder={language === "ar" ? "أدخل الاسم الكامل" : "Enter full name"}
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "البريد الإلكتروني" : "Email"}</Label>
                    <Input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="employee@example.com"
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "كلمة المرور" : "Password"}</Label>
                    <Input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder={language === "ar" ? "أدخل كلمة المرور" : "Enter password"}
                    />
                  </div>
                  <div>
                    <Label>{language === "ar" ? "الدور" : "Role"}</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value: "cashier" | "kitchen" | "hr") =>
                        setNewUser({ ...newUser, role: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={language === "ar" ? "اختر الدور" : "Select role"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cashier">{language === "ar" ? "كاشير" : "Cashier"}</SelectItem>
                        <SelectItem value="kitchen">{language === "ar" ? "مطبخ" : "Kitchen"}</SelectItem>
                        <SelectItem value="hr">{language === "ar" ? "موارد بشرية" : "HR"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{language === "ar" ? "الفرع" : "Branch"}</Label>
                    <Select
                      value={newUser.branchId?.toString() || "all"}
                      onValueChange={(value) =>
                        setNewUser({ ...newUser, branchId: value === "all" ? undefined : parseInt(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={language === "ar" ? "اختر الفرع" : "Select branch"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{language === "ar" ? "جميع الفروع" : "All Branches"}</SelectItem>
                        {branches?.map((branch) => (
                          <SelectItem key={branch.id} value={branch.id.toString()}>
                            {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    {language === "ar" ? "إلغاء" : "Cancel"}
                  </Button>
                  <Button onClick={handleCreateUser} disabled={createUser.isPending}>
                    {createUser.isPending 
                      ? (language === "ar" ? "جاري الإنشاء..." : "Creating...") 
                      : (language === "ar" ? "إنشاء الموظف" : "Create Staff Member")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "إجمالي الموظفين" : "Total Staff"}</CardDescription>
              <CardTitle className="text-2xl">{staffMembers.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "الكاشير" : "Cashiers"}</CardDescription>
              <CardTitle className="text-2xl">
                {staffMembers.filter((u) => u.role === "cashier").length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "المطبخ" : "Kitchen Staff"}</CardDescription>
              <CardTitle className="text-2xl">
                {staffMembers.filter((u) => u.role === "kitchen").length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "الموارد البشرية" : "HR Staff"}</CardDescription>
              <CardTitle className="text-2xl">
                {staffMembers.filter((u) => u.role === "hr").length}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Staff Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {language === "ar" ? "الموظفون" : "Staff Members"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === "ar" ? "الاسم" : "Name"}</TableHead>
                  <TableHead>{language === "ar" ? "البريد" : "Email"}</TableHead>
                  <TableHead>{language === "ar" ? "الدور" : "Role"}</TableHead>
                  <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{language === "ar" ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{language === "ar" ? "الإجراءات" : "Actions"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffMembers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>{getStatusBadge(user.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {user.branchId
                          ? branches?.find((b) => b.id === user.branchId)?.name || "-"
                          : (language === "ar" ? "جميع الفروع" : "All Branches")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title={language === "ar" ? "تعديل" : "Edit"}
                          onClick={() => openEditDialog(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title={language === "ar" ? "إعادة تعيين كلمة المرور" : "Reset Password"}
                          onClick={() => {
                            setSelectedUserId(user.id);
                            setResetPasswordDialog(true);
                          }}
                        >
                          <Key className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title={user.status === "active" 
                            ? (language === "ar" ? "إلغاء التفعيل" : "Deactivate") 
                            : (language === "ar" ? "تفعيل" : "Activate")}
                          onClick={() =>
                            updateUser.mutate({
                              id: user.id,
                              status: user.status === "active" ? "inactive" : "active",
                            })
                          }
                        >
                          {user.status === "active" ? (
                            <Trash2 className="h-4 w-4 text-red-500" />
                          ) : (
                            <Users className="h-4 w-4 text-green-500" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {staffMembers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      {language === "ar" 
                        ? "لا يوجد موظفون بعد. أضف أول موظف للبدء." 
                        : "No staff members yet. Add your first employee to get started."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {language === "ar" ? "تعديل الموظف" : "Edit Staff Member"}
              </DialogTitle>
              <DialogDescription>
                {language === "ar" ? "تحديث معلومات الموظف" : "Update employee information"}
              </DialogDescription>
            </DialogHeader>
            {editUser && (
              <div className="space-y-4">
                <div>
                  <Label>{language === "ar" ? "الاسم الكامل" : "Full Name"}</Label>
                  <Input
                    value={editUser.name}
                    onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>{language === "ar" ? "البريد الإلكتروني" : "Email"}</Label>
                  <Input
                    type="email"
                    value={editUser.email}
                    onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label>{language === "ar" ? "الدور" : "Role"}</Label>
                  <Select
                    value={editUser.role}
                    onValueChange={(value: "cashier" | "kitchen" | "hr") =>
                      setEditUser({ ...editUser, role: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cashier">{language === "ar" ? "كاشير" : "Cashier"}</SelectItem>
                      <SelectItem value="kitchen">{language === "ar" ? "مطبخ" : "Kitchen"}</SelectItem>
                      <SelectItem value="hr">{language === "ar" ? "موارد بشرية" : "HR"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{language === "ar" ? "الفرع" : "Branch"}</Label>
                  <Select
                    value={editUser.branchId?.toString() || "all"}
                    onValueChange={(value) =>
                      setEditUser({ ...editUser, branchId: value === "all" ? undefined : parseInt(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{language === "ar" ? "جميع الفروع" : "All Branches"}</SelectItem>
                      {branches?.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id.toString()}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                {language === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button onClick={handleEditUser} disabled={updateUser.isPending}>
                {updateUser.isPending 
                  ? (language === "ar" ? "جاري الحفظ..." : "Saving...") 
                  : (language === "ar" ? "حفظ التغييرات" : "Save Changes")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reset Password Dialog */}
        <Dialog open={resetPasswordDialog} onOpenChange={setResetPasswordDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {language === "ar" ? "إعادة تعيين كلمة المرور" : "Reset Password"}
              </DialogTitle>
              <DialogDescription>
                {language === "ar" ? "أدخل كلمة مرور جديدة لهذا المستخدم" : "Enter a new password for this user"}
              </DialogDescription>
            </DialogHeader>
            <div>
              <Label>{language === "ar" ? "كلمة المرور الجديدة" : "New Password"}</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={language === "ar" ? "أدخل كلمة المرور الجديدة" : "Enter new password"}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResetPasswordDialog(false)}>
                {language === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button onClick={handleResetPassword} disabled={resetPassword.isPending}>
                {resetPassword.isPending 
                  ? (language === "ar" ? "جاري إعادة التعيين..." : "Resetting...") 
                  : (language === "ar" ? "إعادة تعيين" : "Reset Password")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </OwnerLayout>
  );
}
