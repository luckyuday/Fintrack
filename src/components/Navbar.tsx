import type { navLink } from "@/types";
import { Search, TextAlignJustify, UserRound, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
export default function Navbar() {
  const baseClass =
    "px-3 py-2 rounded-xl w-full text-center hover:bg-primary hover:text-secondary transition-all duration-100 ease";
  const navLinks: navLink[] = [
    {
      title: "Dashboard",
      route: "/",
    },
    {
      title: "Transactions",
      route: "/transactions",
    },
    {
      title: "Insights",
      route: "/insights",
    },
  ];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return (
    <header className="flex bg-background w-full  gap-6 items-center z-40 sticky top-0 border-b mx-auto justify-between py-3 px-5">
      <h1 className="font-bold text-primary flex-1">FinTrack</h1>
      <div
        className={`flex-2 min-w-fit w-1/2 border-l overflow-y-auto lg:border-l-0 bg-background  gap-4 items-stretch lg:items-center justify-between text-lg  lg:text-xs flex flex-col fixed h-full top-0 pt-50 pb-10 px-2 transition-all duration-300 ease-in-out z-50 lg:right-0 lg:p-0  lg:relative  lg:flex-row ${isMenuOpen ? "right-0" : "-right-full"} `}
      >
        <X
          className="lg:hidden absolute top-5 right-5 hover:cursor-pointer"
          onClick={() => setIsMenuOpen(false)}
        />
        <nav className="flex gap-4 items-center flex-col  lg:flex-row">
          {navLinks.map((navLink, idx) => (
            <NavLink
              key={idx}
              to={navLink.route}
              className={({ isActive }) => `
            ${baseClass} ${
              isActive
                ? "text-secondary bg-primary"
                : "underline underline-offset-2"
            }`}
              onClick={() => {
                setIsMenuOpen(false);
              }}
            >
              {navLink.title}
            </NavLink>
          ))}
        </nav>
        <div className="flex px-5 gap-5 lg:gap-10 justify-between items-stretch lg:items-center relative flex-col  lg:flex-row">
          <label className="flex items-center gap-2 px-3 py-2 rounded-full bg-accent transition focus-within:bg-muted hover:cursor-text">
            <Search className="pointer-events-none" />
            <input type="text" className="outline-none bg-transparent" />
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <UserRound />
                Uday
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuItem>Profile</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <TextAlignJustify
        className="lg:hidden"
        onClick={() => setIsMenuOpen(true)}
      />
    </header>
  );
}
