import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Users,
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  LogOut,
  UserCheck,
  CalendarDays,
  ClipboardList,
  DollarSign,
  Calculator,
  Globe,
  Edit,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface Employee {
  id: number;
  name: string;
  nameAr?: string;
  email: string;
  role: string;
  department: string;
  joinDate: string;
  status: "active" | "inactive";
  hourlyRate: number;
  dailyHours: number;
  monthlyWorkDays: number;
}

interface LeaveRequest {
  id: number;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: "pending" | "approved" | "rejected";
  reason: string;
}

interface Shift {
  id: number;
  employeeName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  hoursWorked?: number;
}

const demoEmployees: Employee[] = [
  { id: 1, name: "Ahmad Hassan", nameAr: "أحمد حسن", email: "ahmad@restaurant.com", role: "Cashier", department: "Front", joinDate: "2024-01-15", status: "active", hourlyRate: 5, dailyHours: 8, monthlyWorkDays: 26 },
  { id: 2, name: "Sara Ali", nameAr: "سارة علي", email: "sara@restaurant.com", role: "Kitchen", department: "Kitchen", joinDate: "2024-02-20", status: "active", hourlyRate: 4.5, dailyHours: 8, monthlyWorkDays: 26 },
  { id: 3, name: "Mohammed Omar", nameAr: "محمد عمر", email: "mohammed@restaurant.com", role: "Cashier", department: "Front", joinDate: "2024-03-10", status: "active", hourlyRate: 5, dailyHours: 8, monthlyWorkDays: 26 },
];

const demoLeaveRequests: LeaveRequest[] = [
  { id: 1, employeeName: "Ahmad Hassan", type: "annual", startDate: "2025-01-20", endDate: "2025-01-25", status: "pending", reason: "Family vacation" },
  { id: 2, employeeName: "Sara Ali", type: "sick", startDate: "2025-01-18", endDate: "2025-01-18", status: "approved", reason: "Medical appointment" },
];

const demoShifts: Shift[] = [
  { id: 1, employeeName: "Ahmad Hassan", date: "2025-01-17", startTime: "09:00", endTime: "17:00", status: "completed", hoursWorked: 8 },
  { id: 2, employeeName: "Sara Ali", date: "2025-01-17", startTime: "14:00", endTime: "22:00", status: "scheduled" },
  { id: 3, employeeName: "Mohammed Omar", date: "2025-01-17", startTime: "17:00", endTime: "01:00", status: "scheduled" },
];

export default function HRDashboard() {
  const [, setLocation] = useLocation();
  const { language, setLanguage, isRTL } = useLanguage();
  const [employees, setEmployees] = useState<Employee[]>(demoEmployees);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(demoLeaveRequests);
  const [shifts] = useState<Shift[]>(demoShifts);
  const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
  const [editPayrollOpen, setEditPayrollOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  // Form states
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    nameAr: "",
    email: "",
    phone: "",
    department: "",
    role: "",
    hourlyRate: "",
    dailyHours: "8",
    monthlyWorkDays: "26",
  });

  const handleLeaveAction = (id: number, action: "approved" | "rejected") => {
    setLeaveRequests(leaveRequests.map((req) => req.id === id ? { ...req, status: action } : req));
    toast.success(language === "ar" 
      ? `تم ${action === "approved" ? "قبول" : "رفض"} طلب الإجازة`
      : `Leave request ${action}`
    );
  };

  const calculateMonthlySalary = (emp: Employee) => {
    return emp.hourlyRate * emp.dailyHours * emp.monthlyWorkDays;
  };

  const handleEditPayroll = (emp: Employee) => {
    setSelectedEmployee(emp);
    setEditPayrollOpen(true);
  };

  const handleSavePayroll = () => {
    if (selectedEmployee) {
      setEmployees(employees.map(emp => 
        emp.id === selectedEmployee.id ? selectedEmployee : emp
      ));
      toast.success(language === "ar" ? "تم تحديث بيانات الراتب" : "Payroll updated successfully");
      setEditPayrollOpen(false);
    }
  };

  const handleAddEmployee = () => {
    const newEmp: Employee = {
      id: employees.length + 1,
      name: newEmployee.name,
      nameAr: newEmployee.nameAr,
      email: newEmployee.email,
      role: newEmployee.role,
      department: newEmployee.department,
      joinDate: new Date().toISOString().split("T")[0],
      status: "active",
      hourlyRate: parseFloat(newEmployee.hourlyRate) || 0,
      dailyHours: parseFloat(newEmployee.dailyHours) || 8,
      monthlyWorkDays: parseInt(newEmployee.monthlyWorkDays) || 26,
    };
    setEmployees([...employees, newEmp]);
    toast.success(language === "ar" ? "تم إضافة الموظف" : "Employee added");
    setAddEmployeeOpen(false);
    setNewEmployee({
      name: "",
      nameAr: "",
      email: "",
      phone: "",
      department: "",
      role: "",
      hourlyRate: "",
      dailyHours: "8",
      monthlyWorkDays: "26",
    });
  };

  const pendingLeaves = leaveRequests.filter((r) => r.status === "pending");
  const todayShifts = shifts.filter((s) => s.date === "2025-01-17");
  const totalPayroll = employees.reduce((sum, emp) => sum + calculateMonthlySalary(emp), 0);

  return (
    <div className={`min-h-screen bg-slate-50 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Users className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold">
              {language === "ar" ? "لوحة الموارد البشرية" : "HR Dashboard"}
            </h1>
            <p className="text-muted-foreground text-sm">Electro-POS</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
          >
            <Globe className="h-4 w-4 mr-1" />
            {language === "en" ? "العربية" : "English"}
          </Button>
          <Button variant="outline" onClick={() => setLocation("/login")}>
            <LogOut className="mr-2 h-4 w-4" />
            {language === "ar" ? "خروج" : "Logout"}
          </Button>
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "إجمالي الموظفين" : "Total Employees"}</CardDescription>
              <CardTitle className="text-3xl">{employees.length}</CardTitle>
            </CardHeader>
            <CardContent><UserCheck className="h-5 w-5 text-green-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "شفتات اليوم" : "Today's Shifts"}</CardDescription>
              <CardTitle className="text-3xl">{todayShifts.length}</CardTitle>
            </CardHeader>
            <CardContent><Clock className="h-5 w-5 text-blue-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "طلبات إجازة معلقة" : "Pending Leave"}</CardDescription>
              <CardTitle className="text-3xl">{pendingLeaves.length}</CardTitle>
            </CardHeader>
            <CardContent><CalendarDays className="h-5 w-5 text-orange-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{language === "ar" ? "الموظفين النشطين" : "Active Employees"}</CardDescription>
              <CardTitle className="text-3xl">{employees.filter((e) => e.status === "active").length}</CardTitle>
            </CardHeader>
            <CardContent><ClipboardList className="h-5 w-5 text-purple-500" /></CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-green-700">{language === "ar" ? "إجمالي الرواتب الشهرية" : "Monthly Payroll"}</CardDescription>
              <CardTitle className="text-3xl text-green-700">{totalPayroll.toFixed(2)} JOD</CardTitle>
            </CardHeader>
            <CardContent><DollarSign className="h-5 w-5 text-green-600" /></CardContent>
          </Card>
        </div>

        <Tabs defaultValue="employees">
          <TabsList>
            <TabsTrigger value="employees">{language === "ar" ? "الموظفين" : "Employees"}</TabsTrigger>
            <TabsTrigger value="payroll">{language === "ar" ? "الرواتب" : "Payroll"}</TabsTrigger>
            <TabsTrigger value="attendance">{language === "ar" ? "الحضور" : "Attendance"}</TabsTrigger>
            <TabsTrigger value="shifts">{language === "ar" ? "الشفتات" : "Shifts"}</TabsTrigger>
            <TabsTrigger value="leave">{language === "ar" ? "الإجازات" : "Leave Requests"}</TabsTrigger>
          </TabsList>

          <TabsContent value="employees">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{language === "ar" ? "دليل الموظفين" : "Employee Directory"}</CardTitle>
                  <CardDescription>{language === "ar" ? "إدارة جميع موظفي المطعم" : "Manage all restaurant employees"}</CardDescription>
                </div>
                <Dialog open={addEmployeeOpen} onOpenChange={setAddEmployeeOpen}>
                  <DialogTrigger asChild>
                    <Button><Plus className="mr-2 h-4 w-4" />{language === "ar" ? "إضافة موظف" : "Add Employee"}</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>{language === "ar" ? "إضافة موظف جديد" : "Add New Employee"}</DialogTitle>
                      <DialogDescription>{language === "ar" ? "إنشاء سجل موظف جديد" : "Create a new employee record"}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>{language === "ar" ? "الاسم (إنجليزي)" : "Name (English)"}</Label>
                          <Input 
                            value={newEmployee.name}
                            onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                            placeholder="Full name" 
                          />
                        </div>
                        <div>
                          <Label>{language === "ar" ? "الاسم (عربي)" : "Name (Arabic)"}</Label>
                          <Input 
                            value={newEmployee.nameAr}
                            onChange={(e) => setNewEmployee({...newEmployee, nameAr: e.target.value})}
                            placeholder="الاسم الكامل" 
                            dir="rtl"
                          />
                        </div>
                      </div>
                      <div><Label>{language === "ar" ? "البريد الإلكتروني" : "Email"}</Label>
                        <Input 
                          type="email" 
                          value={newEmployee.email}
                          onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                          placeholder="employee@restaurant.com" 
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>{language === "ar" ? "القسم" : "Department"}</Label>
                          <Select onValueChange={(v) => setNewEmployee({...newEmployee, department: v})}>
                            <SelectTrigger><SelectValue placeholder={language === "ar" ? "اختر القسم" : "Select"} /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="front">{language === "ar" ? "الواجهة" : "Front of House"}</SelectItem>
                              <SelectItem value="kitchen">{language === "ar" ? "المطبخ" : "Kitchen"}</SelectItem>
                              <SelectItem value="management">{language === "ar" ? "الإدارة" : "Management"}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>{language === "ar" ? "الدور" : "Role"}</Label>
                          <Select onValueChange={(v) => setNewEmployee({...newEmployee, role: v})}>
                            <SelectTrigger><SelectValue placeholder={language === "ar" ? "اختر الدور" : "Select"} /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Cashier">{language === "ar" ? "كاشير" : "Cashier"}</SelectItem>
                              <SelectItem value="Kitchen">{language === "ar" ? "مطبخ" : "Kitchen"}</SelectItem>
                              <SelectItem value="HR">{language === "ar" ? "موارد بشرية" : "HR"}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label>{language === "ar" ? "سعر الساعة (JOD)" : "Hourly Rate (JOD)"}</Label>
                          <Input 
                            type="number" 
                            value={newEmployee.hourlyRate}
                            onChange={(e) => setNewEmployee({...newEmployee, hourlyRate: e.target.value})}
                            placeholder="5.00" 
                          />
                        </div>
                        <div>
                          <Label>{language === "ar" ? "ساعات يومية" : "Daily Hours"}</Label>
                          <Input 
                            type="number" 
                            value={newEmployee.dailyHours}
                            onChange={(e) => setNewEmployee({...newEmployee, dailyHours: e.target.value})}
                            placeholder="8" 
                          />
                        </div>
                        <div>
                          <Label>{language === "ar" ? "أيام العمل/شهر" : "Work Days/Month"}</Label>
                          <Input 
                            type="number" 
                            value={newEmployee.monthlyWorkDays}
                            onChange={(e) => setNewEmployee({...newEmployee, monthlyWorkDays: e.target.value})}
                            placeholder="26" 
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAddEmployeeOpen(false)}>
                        {language === "ar" ? "إلغاء" : "Cancel"}
                      </Button>
                      <Button onClick={handleAddEmployee}>
                        {language === "ar" ? "إضافة الموظف" : "Add Employee"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "الاسم" : "Name"}</TableHead>
                      <TableHead>{language === "ar" ? "البريد" : "Email"}</TableHead>
                      <TableHead>{language === "ar" ? "الدور" : "Role"}</TableHead>
                      <TableHead>{language === "ar" ? "القسم" : "Department"}</TableHead>
                      <TableHead>{language === "ar" ? "تاريخ الانضمام" : "Join Date"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell className="font-medium">
                          {language === "ar" && emp.nameAr ? emp.nameAr : emp.name}
                        </TableCell>
                        <TableCell>{emp.email}</TableCell>
                        <TableCell>{emp.role}</TableCell>
                        <TableCell>{emp.department}</TableCell>
                        <TableCell>{emp.joinDate}</TableCell>
                        <TableCell>
                          <Badge className={emp.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {language === "ar" ? (emp.status === "active" ? "نشط" : "غير نشط") : emp.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payroll">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  {language === "ar" ? "إدارة الرواتب" : "Payroll Management"}
                </CardTitle>
                <CardDescription>
                  {language === "ar" ? "إدارة رواتب الموظفين وحساب المستحقات" : "Manage employee salaries and calculate payments"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "الموظف" : "Employee"}</TableHead>
                      <TableHead>{language === "ar" ? "سعر الساعة" : "Hourly Rate"}</TableHead>
                      <TableHead>{language === "ar" ? "ساعات يومية" : "Daily Hours"}</TableHead>
                      <TableHead>{language === "ar" ? "أيام العمل" : "Work Days"}</TableHead>
                      <TableHead>{language === "ar" ? "الراتب الشهري" : "Monthly Salary"}</TableHead>
                      <TableHead>{language === "ar" ? "إجراءات" : "Actions"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell className="font-medium">
                          {language === "ar" && emp.nameAr ? emp.nameAr : emp.name}
                        </TableCell>
                        <TableCell>{emp.hourlyRate.toFixed(2)} JOD</TableCell>
                        <TableCell>{emp.dailyHours} {language === "ar" ? "ساعة" : "hrs"}</TableCell>
                        <TableCell>{emp.monthlyWorkDays} {language === "ar" ? "يوم" : "days"}</TableCell>
                        <TableCell className="font-bold text-green-600">
                          {calculateMonthlySalary(emp).toFixed(2)} JOD
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => handleEditPayroll(emp)}>
                            <Edit className="h-4 w-4 mr-1" />
                            {language === "ar" ? "تعديل" : "Edit"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-green-700">
                      {language === "ar" ? "إجمالي الرواتب الشهرية" : "Total Monthly Payroll"}
                    </span>
                    <span className="text-2xl font-bold text-green-700">
                      {totalPayroll.toFixed(2)} JOD
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle>{language === "ar" ? "تتبع الحضور" : "Attendance Tracking"}</CardTitle>
                <CardDescription>{language === "ar" ? "سجلات الحضور اليومية" : "Daily attendance records"}</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "الموظف" : "Employee"}</TableHead>
                      <TableHead>{language === "ar" ? "التاريخ" : "Date"}</TableHead>
                      <TableHead>{language === "ar" ? "وقت الدخول" : "Check In"}</TableHead>
                      <TableHead>{language === "ar" ? "وقت الخروج" : "Check Out"}</TableHead>
                      <TableHead>{language === "ar" ? "ساعات العمل" : "Hours Worked"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">{language === "ar" ? "أحمد حسن" : "Ahmad Hassan"}</TableCell>
                      <TableCell>2025-01-17</TableCell>
                      <TableCell>09:05 AM</TableCell>
                      <TableCell>05:10 PM</TableCell>
                      <TableCell>8h 5m</TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">{language === "ar" ? "حاضر" : "Present"}</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">{language === "ar" ? "سارة علي" : "Sara Ali"}</TableCell>
                      <TableCell>2025-01-17</TableCell>
                      <TableCell>02:00 PM</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell><Badge className="bg-blue-100 text-blue-800">{language === "ar" ? "يعمل" : "Working"}</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">{language === "ar" ? "محمد عمر" : "Mohammed Omar"}</TableCell>
                      <TableCell>2025-01-17</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell><Badge className="bg-yellow-100 text-yellow-800">{language === "ar" ? "لم يبدأ" : "Not Started"}</Badge></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shifts">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{language === "ar" ? "جدول الشفتات" : "Shift Schedule"}</CardTitle>
                  <CardDescription>{language === "ar" ? "إدارة شفتات الموظفين" : "Manage employee shifts"}</CardDescription>
                </div>
                <Button><Plus className="mr-2 h-4 w-4" />{language === "ar" ? "إضافة شفت" : "Add Shift"}</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "الموظف" : "Employee"}</TableHead>
                      <TableHead>{language === "ar" ? "التاريخ" : "Date"}</TableHead>
                      <TableHead>{language === "ar" ? "البداية" : "Start"}</TableHead>
                      <TableHead>{language === "ar" ? "النهاية" : "End"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shifts.map((shift) => (
                      <TableRow key={shift.id}>
                        <TableCell className="font-medium">{shift.employeeName}</TableCell>
                        <TableCell>{shift.date}</TableCell>
                        <TableCell>{shift.startTime}</TableCell>
                        <TableCell>{shift.endTime}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {language === "ar" 
                              ? (shift.status === "scheduled" ? "مجدول" : "مكتمل")
                              : shift.status
                            }
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leave">
            <Card>
              <CardHeader>
                <CardTitle>{language === "ar" ? "طلبات الإجازة" : "Leave Requests"}</CardTitle>
                <CardDescription>{language === "ar" ? "مراجعة والموافقة على طلبات الإجازة" : "Review and approve leave requests"}</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "الموظف" : "Employee"}</TableHead>
                      <TableHead>{language === "ar" ? "النوع" : "Type"}</TableHead>
                      <TableHead>{language === "ar" ? "من" : "From"}</TableHead>
                      <TableHead>{language === "ar" ? "إلى" : "To"}</TableHead>
                      <TableHead>{language === "ar" ? "السبب" : "Reason"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                      <TableHead>{language === "ar" ? "إجراءات" : "Actions"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaveRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.employeeName}</TableCell>
                        <TableCell className="capitalize">
                          {language === "ar" 
                            ? (req.type === "annual" ? "سنوية" : req.type === "sick" ? "مرضية" : req.type)
                            : req.type
                          }
                        </TableCell>
                        <TableCell>{req.startDate}</TableCell>
                        <TableCell>{req.endDate}</TableCell>
                        <TableCell>{req.reason}</TableCell>
                        <TableCell>
                          <Badge className={
                            req.status === "approved" ? "bg-green-100 text-green-800" :
                            req.status === "rejected" ? "bg-red-100 text-red-800" :
                            "bg-yellow-100 text-yellow-800"
                          }>
                            {language === "ar" 
                              ? (req.status === "approved" ? "مقبول" : req.status === "rejected" ? "مرفوض" : "معلق")
                              : req.status
                            }
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {req.status === "pending" && (
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="text-green-600" onClick={() => handleLeaveAction(req.id, "approved")}>
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleLeaveAction(req.id, "rejected")}>
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Payroll Dialog */}
      <Dialog open={editPayrollOpen} onOpenChange={setEditPayrollOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "تعديل بيانات الراتب" : "Edit Payroll"}</DialogTitle>
            <DialogDescription>
              {selectedEmployee && (language === "ar" && selectedEmployee.nameAr ? selectedEmployee.nameAr : selectedEmployee.name)}
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div>
                <Label>{language === "ar" ? "سعر الساعة (JOD)" : "Hourly Rate (JOD)"}</Label>
                <Input 
                  type="number" 
                  value={selectedEmployee.hourlyRate}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, hourlyRate: parseFloat(e.target.value) || 0})}
                />
              </div>
              <div>
                <Label>{language === "ar" ? "ساعات العمل اليومية" : "Daily Work Hours"}</Label>
                <Input 
                  type="number" 
                  value={selectedEmployee.dailyHours}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, dailyHours: parseFloat(e.target.value) || 0})}
                />
              </div>
              <div>
                <Label>{language === "ar" ? "أيام العمل الشهرية" : "Monthly Work Days"}</Label>
                <Input 
                  type="number" 
                  value={selectedEmployee.monthlyWorkDays}
                  onChange={(e) => setSelectedEmployee({...selectedEmployee, monthlyWorkDays: parseInt(e.target.value) || 0})}
                />
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-muted-foreground">{language === "ar" ? "الراتب الشهري المحسوب" : "Calculated Monthly Salary"}</p>
                <p className="text-2xl font-bold text-green-600">
                  {calculateMonthlySalary(selectedEmployee).toFixed(2)} JOD
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditPayrollOpen(false)}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleSavePayroll}>
              {language === "ar" ? "حفظ" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
