import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, CreditCard, Banknote } from "lucide-react";

export default function CashierPOS() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Point of Sale</h1>
        <p className="text-muted-foreground">Process orders and payments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Items */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Menu Items</CardTitle>
            <CardDescription>Select items to add to order</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:border-indigo-500 transition-colors">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">🍔</div>
                  <p className="font-medium">Burger</p>
                  <p className="text-sm text-muted-foreground">$10.00</p>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:border-indigo-500 transition-colors">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">🍕</div>
                  <p className="font-medium">Pizza</p>
                  <p className="text-sm text-muted-foreground">$15.00</p>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:border-indigo-500 transition-colors">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">🥗</div>
                  <p className="font-medium">Salad</p>
                  <p className="text-sm text-muted-foreground">$8.00</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Current Order */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Current Order
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center text-muted-foreground py-8">
              No items in order
            </div>
            
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax (16%):</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>$0.00</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button className="w-full" size="lg">
                <CreditCard className="mr-2 h-4 w-4" />
                Pay by Card
              </Button>
              <Button className="w-full" variant="outline" size="lg">
                <Banknote className="mr-2 h-4 w-4" />
                Pay Cash
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
