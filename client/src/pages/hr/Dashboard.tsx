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
} from "lucide-react";
import { toast } from "sonner";

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
  joinDate: string;
  status: "active" | "inactive";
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
}

const demoEmployees: Employee[] = [
  { id: 1, name: "Ahmad Hassan", email: "ahmad@restaurant.com", role: "Cashier", department: "Front", joinDate: "2024-01-15", status: "active" },
  { id: 2, name: "Sara Ali", email: "sara@restaurant.com", role: "Kitchen", department: "Kitchen", joinDate: "2024-02-20", status: "active" },
  { id: 3, name: "Mohammed Omar", email: "mohammed@restaurant.com", role: "Cashier", department: "Front", joinDate: "2024-03-10", status: "active" },
];

const demoLeaveRequests: LeaveRequest[] = [
  { id: 1, employeeName: "Ahmad Hassan", type: "annual", startDate: "2025-01-20", endDate: "2025-01-25", status: "pending", reason: "Family vacation" },
  { id: 2, employeeName: "Sara Ali", type: "sick", startDate: "2025-01-18", endDate: "2025-01-18", status: "approved", reason: "Medical appointment" },
];

const demoShifts: Shift[] = [
  { id: 1, employeeName: "Ahmad Hassan", date: "2025-01-17", startTime: "09:00", endTime: "17:00", status: "scheduled" },
  { id: 2, employeeName: "Sara Ali", date: "2025-01-17", startTime: "14:00", endTime: "22:00", status: "scheduled" },
  { id: 3, employeeName: "Mohammed Omar", date: "2025-01-17", startTime: "17:00", endTime: "01:00", status: "scheduled" },
];

export default function HRDashboard() {
  const [, setLocation] = useLocation();
  const [employees] = useState<Employee[]>(demoEmployees);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(demoLeaveRequests);
  const [shifts] = useState<Shift[]>(demoShifts);
  const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
  const [addShiftOpen, setAddShiftOpen] = useState(false);

  const handleLeaveAction = (id: number, action: "approved" | "rejected") => {
    setLeaveRequests(leaveRequests.map((req) => req.id === id ? { ...req, status: action } : req));
    toast.success(`Leave request ${action}`);
  };

  const pendingLeaves = leaveRequests.filter((r) => r.status === "pending");
  const todayShifts = shifts.filter((s) => s.date === "2025-01-17");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Users className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold">HR Dashboard</h1>
            <p className="text-muted-foreground text-sm">Electro-POS</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setLocation("/login")}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Employees</CardDescription>
              <CardTitle className="text-3xl">{employees.length}</CardTitle>
            </CardHeader>
            <CardContent><UserCheck className="h-5 w-5 text-green-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Today's Shifts</CardDescription>
              <CardTitle className="text-3xl">{todayShifts.length}</CardTitle>
            </CardHeader>
            <CardContent><Clock className="h-5 w-5 text-blue-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pending Leave Requests</CardDescription>
              <CardTitle className="text-3xl">{pendingLeaves.length}</CardTitle>
            </CardHeader>
            <CardContent><CalendarDays className="h-5 w-5 text-orange-500" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Employees</CardDescription>
              <CardTitle className="text-3xl">{employees.filter((e) => e.status === "active").length}</CardTitle>
            </CardHeader>
            <CardContent><ClipboardList className="h-5 w-5 text-purple-500" /></CardContent>
          </Card>
        </div>

        <Tabs defaultValue="employees">
          <TabsList>
            <TabsTrigger value="employees">Employees</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="shifts">Shifts</TabsTrigger>
            <TabsTrigger value="leave">Leave Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="employees">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Employee Directory</CardTitle>
                  <CardDescription>Manage all restaurant employees</CardDescription>
                </div>
                <Dialog open={addEmployeeOpen} onOpenChange={setAddEmployeeOpen}>
                  <DialogTrigger asChild>
                    <Button><Plus className="mr-2 h-4 w-4" />Add Employee</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Employee</DialogTitle>
                      <DialogDescription>Create a new employee record</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div><Label>Full Name</Label><Input placeholder="Enter full name" /></div>
                      <div><Label>Email</Label><Input type="email" placeholder="employee@restaurant.com" /></div>
                      <div><Label>Phone</Label><Input placeholder="+962 7 1234 5678" /></div>
                      <div>
                        <Label>Department</Label>
                        <Select><SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="front">Front of House</SelectItem>
                            <SelectItem value="kitchen">Kitchen</SelectItem>
                            <SelectItem value="management">Management</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAddEmployeeOpen(false)}>Cancel</Button>
                      <Button onClick={() => { toast.success("Employee added"); setAddEmployeeOpen(false); }}>Add Employee</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Join Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell className="font-medium">{emp.name}</TableCell>
                        <TableCell>{emp.email}</TableCell>
                        <TableCell>{emp.role}</TableCell>
                        <TableCell>{emp.department}</TableCell>
                        <TableCell>{emp.joinDate}</TableCell>
                        <TableCell>
                          <Badge className={emp.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>{emp.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Tracking</CardTitle>
                <CardDescription>Daily attendance records</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Hours Worked</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Ahmad Hassan</TableCell>
                      <TableCell>2025-01-17</TableCell>
                      <TableCell>09:05 AM</TableCell>
                      <TableCell>05:10 PM</TableCell>
                      <TableCell>8h 5m</TableCell>
                      <TableCell><Badge className="bg-green-100 text-green-800">Present</Badge></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Sara Ali</TableCell>
                      <TableCell>2025-01-17</TableCell>
                      <TableCell>02:00 PM</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell>-</TableCell>
                      <TableCell><Badge className="bg-blue-100 text-blue-800">Working</Badge></TableCell>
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
                  <CardTitle>Shift Schedule</CardTitle>
                  <CardDescription>Manage employee shifts</CardDescription>
                </div>
                <Dialog open={addShiftOpen} onOpenChange={setAddShiftOpen}>
                  <DialogTrigger asChild>
                    <Button><Plus className="mr-2 h-4 w-4" />Add Shift</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Schedule New Shift</DialogTitle>
                      <DialogDescription>Create a new shift assignment</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Employee</Label>
                        <Select><SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                          <SelectContent>
                            {employees.map((emp) => (<SelectItem key={emp.id} value={emp.id.toString()}>{emp.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div><Label>Date</Label><Input type="date" /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><Label>Start Time</Label><Input type="time" /></div>
                        <div><Label>End Time</Label><Input type="time" /></div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAddShiftOpen(false)}>Cancel</Button>
                      <Button onClick={() => { toast.success("Shift scheduled"); setAddShiftOpen(false); }}>Schedule Shift</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Start Time</TableHead>
                      <TableHead>End Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shifts.map((shift) => (
                      <TableRow key={shift.id}>
                        <TableCell className="font-medium">{shift.employeeName}</TableCell>
                        <TableCell>{shift.date}</TableCell>
                        <TableCell>{shift.startTime}</TableCell>
                        <TableCell>{shift.endTime}</TableCell>
                        <TableCell><Badge className="bg-blue-100 text-blue-800">{shift.status}</Badge></TableCell>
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
                <CardTitle>Leave Requests</CardTitle>
                <CardDescription>Manage employee leave requests</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaveRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.employeeName}</TableCell>
                        <TableCell className="capitalize">{req.type}</TableCell>
                        <TableCell>{req.startDate}</TableCell>
                        <TableCell>{req.endDate}</TableCell>
                        <TableCell>{req.reason}</TableCell>
                        <TableCell>
                          <Badge className={
                            req.status === "approved" ? "bg-green-100 text-green-800" :
                            req.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }>{req.status}</Badge>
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
    </div>
  );
}
