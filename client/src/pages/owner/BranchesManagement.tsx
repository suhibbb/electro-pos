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
import { Plus, Pencil, Building2, MapPin, LayoutGrid } from "lucide-react";
import OwnerLayout from "./OwnerLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function BranchesManagement() {
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [newBranch, setNewBranch] = useState({
    name: "",
    address: "",
    phone: "",
    workingHours: "",
  });
  const [newTable, setNewTable] = useState({
    branchId: 0,
    tableNumber: "",
    capacity: 4,
    area: "Indoor",
  });

  const { data: branches, refetch: refetchBranches } = trpc.owner.getBranches.useQuery();
  const { data: tables, refetch: refetchTables } = trpc.owner.getTables.useQuery({
    branchId: selectedBranch || undefined,
  });

  const createBranch = trpc.owner.createBranch.useMutation({
    onSuccess: () => {
      toast.success("Branch created successfully");
      setBranchDialogOpen(false);
      setNewBranch({ name: "", address: "", phone: "", workingHours: "" });
      refetchBranches();
    },
    onError: (error) => toast.error(error.message),
  });

  const updateBranch = trpc.owner.updateBranch.useMutation({
    onSuccess: () => {
      toast.success("Branch updated");
      refetchBranches();
    },
    onError: (error) => toast.error(error.message),
  });

  const createTable = trpc.owner.createTable.useMutation({
    onSuccess: () => {
      toast.success("Table created successfully");
      setTableDialogOpen(false);
      setNewTable({ branchId: 0, tableNumber: "", capacity: 4, area: "Indoor" });
      refetchTables();
    },
    onError: (error) => toast.error(error.message),
  });

  const handleCreateBranch = () => {
    if (!newBranch.name) {
      toast.error("Branch name is required");
      return;
    }
    createBranch.mutate(newBranch);
  };

  const handleCreateTable = () => {
    if (!newTable.branchId || !newTable.tableNumber) {
      toast.error("Branch and table number are required");
      return;
    }
    createTable.mutate(newTable);
  };

  return (
    <OwnerLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Branches & Tables</h1>
            <p className="text-muted-foreground">Manage your restaurant locations and seating</p>
          </div>
        </div>

        <Tabs defaultValue="branches">
          <TabsList>
            <TabsTrigger value="branches">Branches</TabsTrigger>
            <TabsTrigger value="tables">Tables</TabsTrigger>
          </TabsList>

          <TabsContent value="branches" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Branch
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Branch</DialogTitle>
                    <DialogDescription>Create a new restaurant location</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Branch Name</Label>
                      <Input
                        value={newBranch.name}
                        onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                        placeholder="e.g., Downtown Branch"
                      />
                    </div>
                    <div>
                      <Label>Address</Label>
                      <Textarea
                        value={newBranch.address}
                        onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
                        placeholder="Full address"
                      />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input
                        value={newBranch.phone}
                        onChange={(e) => setNewBranch({ ...newBranch, phone: e.target.value })}
                        placeholder="+962 7 1234 5678"
                      />
                    </div>
                    <div>
                      <Label>Working Hours</Label>
                      <Input
                        value={newBranch.workingHours}
                        onChange={(e) => setNewBranch({ ...newBranch, workingHours: e.target.value })}
                        placeholder="e.g., 9:00 AM - 11:00 PM"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setBranchDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateBranch} disabled={createBranch.isPending}>
                      {createBranch.isPending ? "Creating..." : "Create Branch"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {branches?.map((branch) => (
                <Card key={branch.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        {branch.name}
                      </div>
                      <Button variant="ghost" size="icon">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {branch.address && (
                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <span>{branch.address}</span>
                      </div>
                    )}
                    {branch.phone && (
                      <p className="text-sm text-muted-foreground">📞 {branch.phone}</p>
                    )}
                    {branch.workingHours && (
                      <p className="text-sm text-muted-foreground">🕐 {branch.workingHours}</p>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm">Active</span>
                      <Switch
                        checked={branch.isActive}
                        onCheckedChange={(checked) =>
                          updateBranch.mutate({ id: branch.id, isActive: checked })
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!branches || branches.length === 0) && (
                <Card className="col-span-full">
                  <CardContent className="py-10 text-center text-muted-foreground">
                    <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No branches yet. Create your first branch to get started.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="tables" className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <Button
                  variant={selectedBranch === null ? "default" : "outline"}
                  onClick={() => setSelectedBranch(null)}
                >
                  All Tables
                </Button>
                {branches?.map((branch) => (
                  <Button
                    key={branch.id}
                    variant={selectedBranch === branch.id ? "default" : "outline"}
                    onClick={() => setSelectedBranch(branch.id)}
                  >
                    {branch.name}
                  </Button>
                ))}
              </div>
              <Dialog open={tableDialogOpen} onOpenChange={setTableDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Table
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Table</DialogTitle>
                    <DialogDescription>Create a new table for seating</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Branch</Label>
                      <select
                        className="w-full h-10 px-3 rounded-md border"
                        value={newTable.branchId}
                        onChange={(e) =>
                          setNewTable({ ...newTable, branchId: parseInt(e.target.value) })
                        }
                      >
                        <option value={0}>Select branch</option>
                        {branches?.map((branch) => (
                          <option key={branch.id} value={branch.id}>
                            {branch.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label>Table Number</Label>
                      <Input
                        value={newTable.tableNumber}
                        onChange={(e) => setNewTable({ ...newTable, tableNumber: e.target.value })}
                        placeholder="e.g., T1, A1, 101"
                      />
                    </div>
                    <div>
                      <Label>Capacity</Label>
                      <Input
                        type="number"
                        value={newTable.capacity}
                        onChange={(e) =>
                          setNewTable({ ...newTable, capacity: parseInt(e.target.value) })
                        }
                        placeholder="Number of seats"
                      />
                    </div>
                    <div>
                      <Label>Area</Label>
                      <select
                        className="w-full h-10 px-3 rounded-md border"
                        value={newTable.area}
                        onChange={(e) => setNewTable({ ...newTable, area: e.target.value })}
                      >
                        <option value="Indoor">Indoor</option>
                        <option value="Outdoor">Outdoor</option>
                        <option value="VIP">VIP</option>
                        <option value="Terrace">Terrace</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTableDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateTable} disabled={createTable.isPending}>
                      {createTable.isPending ? "Creating..." : "Create Table"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LayoutGrid className="h-5 w-5" />
                  Tables
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Table #</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Area</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tables?.map((table) => (
                      <TableRow key={table.id}>
                        <TableCell className="font-medium">{table.tableNumber}</TableCell>
                        <TableCell>
                          {branches?.find((b) => b.id === table.branchId)?.name || "-"}
                        </TableCell>
                        <TableCell>Indoor</TableCell>
                        <TableCell>{table.capacity} seats</TableCell>
                        <TableCell>
                          <Switch checked={table.isAvailable} />
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!tables || tables.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                          No tables yet. Add tables to manage seating.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </OwnerLayout>
  );
}
