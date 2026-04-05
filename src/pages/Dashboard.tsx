import { useMemo, useState } from "react";
import { useTransactions } from "@/context/TransactionContext";
import {
  calculateTotalBalance,
  calculateTotalIncome,
  calculateTotalExpenses,
  formatCurrency,
  groupDataByCategory,
  groupDataByMonth,
} from "@/lib/dashboardUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import type { ChartConfig as ChartConfigType } from "@/components/ui/chart";
import { LineChart, Line, XAxis, PieChart, Pie } from "recharts";
import { Wallet, ArrowDown, ArrowUp, Plus } from "lucide-react";

const barChartConfig = {
  income: { label: "Income", color: "#2563eb" },
  expense: { label: "Expense", color: "#93c5fd" },
} satisfies ChartConfigType;

const pieChartConfig = {
  value: { label: "Spent" },
} satisfies ChartConfigType;

const COLORS = ["#1e40af", "#3b82f6", "#60a5fa", "#93c5fd"];

export default function Dashboard() {
  const { transactions } = useTransactions();
  const [timeRange, setTimeRange] = useState<"30D" | "90D">("30D");

  const { currentTransactions, previousTransactions, currentCutoff } =
    useMemo(() => {
      if (transactions.length === 0)
        return {
          currentTransactions: [],
          previousTransactions: [],
          currentCutoff: new Date(),
        };
      let latestDateStr = transactions[0].date;
      for (let i = 0; i < transactions.length; i++) {
        if (new Date(transactions[i].date) > new Date(latestDateStr)) {
          latestDateStr = transactions[i].date;
        }
      }

      const cutoff = new Date(latestDateStr);
      cutoff.setDate(cutoff.getDate() - (timeRange === "30D" ? 30 : 90));

      const prevCutoff = new Date(cutoff);
      prevCutoff.setDate(
        prevCutoff.getDate() - (timeRange === "30D" ? 30 : 90),
      );

      const currentT = transactions.filter((t) => new Date(t.date) >= cutoff);
      const previousT = transactions.filter((t) => {
        const d = new Date(t.date);
        return d >= prevCutoff && d < cutoff;
      });

      return {
        currentTransactions: currentT,
        previousTransactions: previousT,
        currentCutoff: cutoff,
      };
    }, [transactions, timeRange]);

  const totalBalance = calculateTotalBalance(transactions);
  const prevBalance = calculateTotalBalance(
    transactions.filter((t) => new Date(t.date) < currentCutoff),
  );

  const totalIncome = calculateTotalIncome(currentTransactions);
  const prevIncome = calculateTotalIncome(previousTransactions);

  const totalExpenses = calculateTotalExpenses(currentTransactions);
  const prevExpenses = calculateTotalExpenses(previousTransactions);

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) {
      if (current > 0) return 100;
      return 0;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
  };

  const balanceChange = calculateChange(totalBalance, prevBalance);
  const incomeChange = calculateChange(totalIncome, prevIncome);
  const expenseChange = calculateChange(totalExpenses, prevExpenses);

  const renderChange = (value: number, inverseWarning: boolean = false) => {
    const isPositive = value >= 0;
    const isGood = inverseWarning ? !isPositive : isPositive;
    const colorClass = isGood ? "text-success" : "text-destructive";
    const sign = isPositive ? "+" : "";
    return (
      <span className={`${colorClass} font-medium`}>
        {sign}
        {value.toFixed(1)}%
      </span>
    );
  };

  const monthlyData = groupDataByMonth(currentTransactions);
  const categoryData = groupDataByCategory(currentTransactions);

  const dynamicPieData = useMemo(() => {
    return categoryData.map((item, index) => ({
      ...item,
      fill: COLORS[index % COLORS.length],
    }));
  }, [categoryData]);

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold text-foreground tracking-tighter">
            Overview
          </h2>
          <p className="text-muted-foreground mt-1.5 font-medium text-sm">
            Here's what's happening with your money.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="rounded-full text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/50 hover:bg-blue-50 dark:hover:bg-blue-900 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
          >
            Export
          </Button>
          <Button className="rounded-full bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white shadow-md gap-2 transition-colors">
            <Plus className="h-4 w-4" /> New
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none transition-colors">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
                Current Balance
              </p>
              <div className="bg-primary/10 text-primary p-2.5 rounded-xl">
                <Wallet className="h-6 w-6" strokeWidth={2} />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(totalBalance)}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {renderChange(balanceChange)} vs last{" "}
              {Number(timeRange.slice(0, 2)) / 30} month
              {Number(timeRange.slice(0, 2)) / 30 > 1 ? "s" : ""}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none transition-colors">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
                Income
              </p>
              <div className="bg-success/10 text-success p-2.5 rounded-full">
                <ArrowUp className="h-6 w-6" strokeWidth={2.5} />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(totalIncome)}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {renderChange(incomeChange)} vs last{" "}
              {Number(timeRange.slice(0, 2)) / 30} month
              {Number(timeRange.slice(0, 2)) / 30 > 1 ? "s" : ""}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none transition-colors">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
                Spending
              </p>
              <div className="bg-destructive/10 text-destructive p-2.5 rounded-full">
                <ArrowDown className="h-6 w-6" strokeWidth={2.5} />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(totalExpenses)}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {renderChange(expenseChange, true)} vs last{" "}
              {Number(timeRange.slice(0, 2)) / 30} month
              {Number(timeRange.slice(0, 2)) / 30 > 1 ? "s" : ""}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3 ">
        <Card className="md:col-span-2 rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-semibold text-foreground tracking-tight">
                  Balance over time
                </h3>
              </div>
              <div className="flex bg-muted rounded-full p-1">
                <button
                  onClick={() => setTimeRange("30D")}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${timeRange === "30D" ? "text-primary bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                >
                  30D
                </button>
                <button
                  onClick={() => setTimeRange("90D")}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${timeRange === "90D" ? "text-primary bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                >
                  90D
                </button>
              </div>
            </div>
            <ChartContainer config={barChartConfig} className="h-70 w-full">
              <LineChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  fontSize={10}
                  tick={{ fill: "#94a3b8" }}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dashed" />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="var(--color-success)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "var(--color-success)" }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="var(--color-destructive)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "var(--color-destructive)" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none transition-colors">
          <CardContent className="p-6">
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground tracking-tight">
                Where your money goes
              </h3>
            </div>
            <ChartContainer config={pieChartConfig} className="h-70 w-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={dynamicPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  stroke="none"
                  dataKey="value"
                  nameKey="name"
                />
              </PieChart>
            </ChartContainer>

            <div className="mt-8 space-y-3">
              {dynamicPieData.slice(0, 3).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-semibold text-foreground">
                    {Math.round((item.value / totalExpenses) * 100) || 0}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
