import type { navLink } from "@/types";
import { Search, Bell, Menu, X, ShieldAlert, UserRound, Moon, Sun } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";
import { useTransactions } from "@/context/TransactionContext";

const NAV_LINKS: navLink[] = [
  { title: "Dashboard", route: "/" },
  { title: "Transactions", route: "/transactions" },
  { title: "Insights", route: "/insights" },
];

function NavItems({ isMobile, onClick }: { isMobile?: boolean; onClick?: () => void }) {
  return (
    <>
      {NAV_LINKS.map((navLink, idx) => (
        <NavLink
          key={idx}
          to={navLink.route}
          onClick={onClick}
          className={({ isActive }) =>
            isMobile
              ? `px-4 py-3 rounded-xl text-base font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
              : `flex items-center h-16 px-1 text-sm font-medium transition-colors border-b-2 ${isActive
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground hover:border-muted"
              }`
          }
        >
          {navLink.title}
        </NavLink>
      ))}
    </>
  );
}

export default function Navbar() {
  const { role, setRole } = useTransactions();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (localStorage.getItem("fintrack_theme") as "light" | "dark") || "light"
  );

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("fintrack_theme", theme);
  }, [theme]);

  return (
    <header className="flex bg-card w-full h-16 items-center z-40 sticky top-0 border-b border-border px-6 md:px-10 shrink-0 transition-colors">
      <div className="flex items-center gap-8 w-full max-w-7xl mx-auto">
        <h1 className="font-bold text-primary text-xl tracking-tight mr-4">FinTrack</h1>

        <nav className="hidden md:flex items-center h-full gap-6 flex-1">
          <NavItems />
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <div className="relative flex items-center">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground z-10" />
            <input type="text" placeholder="Search..." className="pl-9 pr-4 py-2 w-64 bg-muted border-transparent rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:bg-background transition-all text-foreground" />
          </div>

          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="text-muted-foreground rounded-full hover:bg-muted">
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full hover:bg-muted">
            <Bell className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 rounded-full pl-2 pr-3 bg-muted/50 hover:bg-muted border border-border h-9">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  {role === "admin" ? <ShieldAlert className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}
                </div>
                <span className="text-sm font-medium text-foreground uppercase tracking-wider text-[10px]">{role === "admin" ? "Admin" : "User"}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setRole("user")} className="cursor-pointer">Viewer</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRole("admin")} className="cursor-pointer">Admin</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile Toggle */}
        <Button variant="ghost" size="icon" className="md:hidden ml-auto text-muted-foreground" onClick={() => setIsMenuOpen(true)}>
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      {/* Mobile nav logic */}
      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100] md:hidden animate-in fade-in"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-3/4 max-w-sm bg-card border-l border-border shadow-2xl p-6 flex flex-col gap-6 z-[100] md:hidden animate-in slide-in-from-right-full duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-primary text-xl tracking-tight">Menu</h2>
              <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => setIsMenuOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <NavItems isMobile onClick={() => setIsMenuOpen(false)} />
            </div>

            <div className="mt-auto flex flex-col gap-4 border-t border-border pt-6">
              <Button variant="outline" className="w-full justify-start text-foreground rounded-full h-12" onClick={() => { setTheme(theme === "light" ? "dark" : "light"); }}>
                {theme === "light" ? <><Moon className="h-5 w-5 mr-3 text-muted-foreground" /> Dark Mode</> : <><Sun className="h-5 w-5 mr-3 text-muted-foreground" /> Light Mode</>}
              </Button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
