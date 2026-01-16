import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { Building2, CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { data: stats } = trpc.superadmin.getStats.useQuery();
  const { data: pendingRestaurants, refetch: refetchPending } = trpc.superadmin.getPendingRestaurants.useQuery();
  const { data: allRestaurants, refetch: refetchAll } = trpc.superadmin.getAllRestaurants.useQuery();

  const approveMutation = trpc.superadmin.approveRestaurant.useMutation({
    onSuccess: () => {
      toast.success("Restaurant approved successfully");
      refetchPending();
      refetchAll();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const rejectMutation = trpc.superadmin.rejectRestaurant.useMutation({
    onSuccess: () => {
      toast.success("Restaurant rejected");
      refetchPending();
      refetchAll();
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleApprove = (restaurantId: number) => {
    if (confirm("Are you sure you want to approve this restaurant?")) {
      approveMutation.mutate({ restaurantId });
    }
  };

  const handleReject = (restaurantId: number) => {
    const reason = prompt("Enter rejection reason:");
    if (reason) {
      rejectMutation.mutate({ restaurantId, reason });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Active</Badge>;
      case "pending":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case "inactive":
        return <Badge variant="outline"><AlertCircle className="w-3 h-3 mr-1" />Inactive</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage restaurants and system settings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Restaurants</CardDescription>
            <CardTitle className="text-3xl">{stats?.totalRestaurants || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Approval</CardDescription>
            <CardTitle className="text-3xl text-yellow-600">{stats?.pendingCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active</CardDescription>
            <CardTitle className="text-3xl text-green-600">{stats?.activeCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rejected</CardDescription>
            <CardTitle className="text-3xl text-red-600">{stats?.rejectedCount || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests */}
      {pendingRestaurants && pendingRestaurants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Restaurant Requests</CardTitle>
            <CardDescription>Review and approve new restaurant registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Restaurant Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingRestaurants.map((restaurant) => (
                  <TableRow key={restaurant.id}>
                    <TableCell className="font-medium">{restaurant.name}</TableCell>
                    <TableCell>
                      {restaurant.city && restaurant.country
                        ? `${restaurant.city}, ${restaurant.country}`
                        : restaurant.city || restaurant.country || "-"}
                    </TableCell>
                    <TableCell>{restaurant.phone || "-"}</TableCell>
                    <TableCell>{new Date(restaurant.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(restaurant.id)}
                          disabled={approveMutation.isPending}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(restaurant.id)}
                          disabled={rejectMutation.isPending}
                        >
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* All Restaurants */}
      <Card>
        <CardHeader>
          <CardTitle>All Restaurants</CardTitle>
          <CardDescription>View and manage all registered restaurants</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allRestaurants?.map((restaurant) => (
                <TableRow key={restaurant.id}>
                  <TableCell className="font-medium">{restaurant.name}</TableCell>
                  <TableCell>{getStatusBadge(restaurant.status)}</TableCell>
                  <TableCell>
                    {restaurant.city && restaurant.country
                      ? `${restaurant.city}, ${restaurant.country}`
                      : restaurant.city || restaurant.country || "-"}
                  </TableCell>
                  <TableCell>{restaurant.baseCurrency}</TableCell>
                  <TableCell>{new Date(restaurant.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
              {(!allRestaurants || allRestaurants.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No restaurants registered yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
