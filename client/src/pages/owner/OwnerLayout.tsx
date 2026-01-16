import { ReactNode } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Users,
  Building2,
  Settings,
  BarChart3,
  LogOut,
  Menu as MenuIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface OwnerLayoutProps {
  children: ReactNode;
}

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/owner" },
  { icon: UtensilsCrossed, label: "Menu", path: "/owner/menu" },
  { icon: Users, label: "Staff", path: "/owner/staff" },
  { icon: Building2, label: "Branches", path: "/owner/branches" },
  { icon: BarChart3, label: "Reports", path: "/owner/reports" },
  { icon: Settings, label: "Settings", path: "/owner/settings" },
];

export default function OwnerLayout({ children }: OwnerLayoutProps) {
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    // TODO: Implement logout
    setLocation("/login");
  };

  const Sidebar = () => (
    <div className="flex h-full flex-col bg-slate-900 text-white">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-indigo-400">Electro-POS</h1>
        <p className="text-sm text-slate-400 mt-1">Owner Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                <span className="text-sm font-bold">O</span>
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium">Owner</p>
                <p className="text-xs text-slate-400">Restaurant Name</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 border-r">
        <Sidebar />
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-10 flex items-center px-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <MenuIcon className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
        <h1 className="ml-4 text-lg font-bold">Electro-POS</h1>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:mt-0 mt-16">
        {children}
      </main>
    </div>
  );
}
