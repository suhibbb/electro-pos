import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ChefHat } from "lucide-react";

export default function KitchenKDS() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ChefHat className="h-8 w-8" />
          Kitchen Display System
        </h1>
        <p className="text-muted-foreground">Manage incoming orders</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Sample Order Card */}
        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">Order #001</CardTitle>
                <CardDescription>Table 5 - Dine In</CardDescription>
              </div>
              <Badge variant="secondary">
                <Clock className="w-3 h-3 mr-1" />
                5 min
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>1x Burger</span>
                <span className="text-muted-foreground">No onions</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>2x Pizza</span>
                <span className="text-muted-foreground">Extra cheese</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="flex-1">Start Preparing</Button>
            </div>
          </CardContent>
        </Card>

        {/* Empty State */}
        <Card className="md:col-span-2">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ChefHat className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No active orders</p>
            <p className="text-sm text-muted-foreground">New orders will appear here</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
