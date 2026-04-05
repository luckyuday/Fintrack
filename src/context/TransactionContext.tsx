import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Transaction } from "@/types";
import { transactions as mockTransactions } from "@/data/transactions";

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: number) => void;
  role: "user" | "admin";
  setRole: (role: "user" | "admin") => void;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("fintrack_transactions");
    if (saved) {
      const parsed = JSON.parse(saved);
      const isOutdated = !parsed.some((t: Transaction) => t.description.includes("TCS Salary"));
      if (isOutdated) {
        return mockTransactions;
      }
      return parsed;
    }
    return mockTransactions;
  });

  const [role, setRole] = useState<"user" | "admin">(() => {
    const savedRole = localStorage.getItem("fintrack_role");
    return (savedRole as "user" | "admin") || "user";
  });

  useEffect(() => {
    localStorage.setItem("fintrack_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("fintrack_role", role);
  }, [role]);

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction = {
      ...transaction,
      id: Date.now(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id: number) => {
    setTransactions((prev) => prev.filter(t => t.id !== id));
  };

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction, deleteTransaction, role, setRole }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransactions must be used within a TransactionProvider");
  }
  return context;
};
