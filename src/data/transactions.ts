import type { Transaction } from "@/types";

export const transactions: Transaction[] = [
  {
    id: 1,
    date: "2026-03-01",
    amount: 50000,
    category: "Salary",
    type: "income",
    description: "Monthly Salary",
  },
  {
    id: 2,
    date: "2026-03-02",
    amount: 2000,
    category: "Food",
    type: "expense",
    description: "Swiggy",
  },
  {
    id: 3,
    date: "2026-03-05",
    amount: 3000,
    category: "Shopping",
    type: "expense",
    description: "Amazon",
  },
];
