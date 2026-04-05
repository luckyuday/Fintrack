import type { Transaction } from "@/types";

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calculateTotalBalance = (transactions: Transaction[]) => {
  let acc = 0;
  for (let i = 0; i < transactions.length; i++) {
    const curr = transactions[i];
    if (curr.type === "income") {
      acc = acc + curr.amount;
    } else {
      acc = acc - curr.amount;
    }
  }
  return acc;
};

export const calculateTotalIncome = (transactions: Transaction[]) => {
  let totalIncome = 0;
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].type === "income") {
      totalIncome = totalIncome + transactions[i].amount;
    }
  }
  return totalIncome;
};

export const calculateTotalExpenses = (transactions: Transaction[]) => {
  let totalExpenses = 0;
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].type === "expense") {
      totalExpenses = totalExpenses + transactions[i].amount;
    }
  }
  return totalExpenses;
};

export const groupDataByCategory = (transactions: Transaction[]) => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const grouped = expenses.reduce((acc, curr) => {
    if (!acc[curr.category]) {
      acc[curr.category] = 0;
    }
    acc[curr.category] += curr.amount;
    return acc;
  }, {} as Record<string, number>);

  return Object.keys(grouped).map((key) => ({
    name: key,
    value: grouped[key],
  }));
};

export const groupDataByMonth = (transactions: Transaction[]) => {
  const grouped = transactions.reduce((acc, curr) => {
    const d = new Date(curr.date);
    const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
    const monthName = d.toLocaleString('default', { month: 'short' });
    if (!acc[monthKey]) {
      acc[monthKey] = { name: monthName, income: 0, expense: 0, _ts: d.getTime() };
    }
    acc[monthKey][curr.type] += curr.amount;
    return acc;
  }, {} as Record<string, { name: string; income: number; expense: number; _ts: number }>);

  return Object.values(grouped).sort((a, b) => a._ts - b._ts);
};
