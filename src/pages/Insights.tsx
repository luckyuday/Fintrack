import { useMemo } from "react";
import { useTransactions } from "@/context/TransactionContext";
import { formatCurrency } from "@/lib/dashboardUtils";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Lightbulb, Sparkles, Theater } from "lucide-react";

export default function Insights() {
  const { transactions } = useTransactions();

  const { currentIncome, currentExpense, prevIncome, prevExpense, highestCategory, miniBarData } = useMemo(() => {
    if (transactions.length === 0) {
      return { currentIncome: 0, currentExpense: 0, prevIncome: 0, prevExpense: 0, highestCategory: ["None", 0] as [string, number], miniBarData: [] };
    }

    let latestDateStr = transactions[0].date;
    for (let i = 0; i < transactions.length; i++) {
      if (new Date(transactions[i].date).getTime() > new Date(latestDateStr).getTime()) {
        latestDateStr = transactions[i].date;
      }
    }

    const currentCutoff = new Date(latestDateStr);
    currentCutoff.setDate(currentCutoff.getDate() - 30);

    const prevCutoff = new Date(currentCutoff);
    prevCutoff.setDate(prevCutoff.getDate() - 30);

    const currentT = transactions.filter(t => new Date(t.date) >= currentCutoff);
    const previousT = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= prevCutoff && d < currentCutoff;
    });

    let currInc = 0;
    let currExp = 0;
    for (let i = 0; i < currentT.length; i++) {
      if (currentT[i].type === "income") {
        currInc = currInc + currentT[i].amount;
      } else if (currentT[i].type === "expense") {
        currExp = currExp + currentT[i].amount;
      }
    }
    
    let prvInc = 0;
    let prvExp = 0;
    for (let i = 0; i < previousT.length; i++) {
      if (previousT[i].type === "income") {
        prvInc = prvInc + previousT[i].amount;
      } else if (previousT[i].type === "expense") {
        prvExp = prvExp + previousT[i].amount;
      }
    }

    const expenseByCategory = currentT
      .filter(t => t.type === "expense")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const highestCat = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1])[0] || ["No Expenses", 0];

    const top6 = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxVal = top6[0] ? top6[0][1] : 1;
    const bars = top6.map((item, idx) => ({
      name: item[0],
      value: item[1],
      fill: idx === 0 ? "#0f4aab" : undefined,
      max: maxVal
    }));
    while (bars.length < 6) {
      bars.push({ name: "-", value: 0, fill: undefined, max: maxVal });
    }

    return { currentIncome: currInc, currentExpense: currExp, prevIncome: prvInc, prevExpense: prvExp, highestCategory: highestCat, miniBarData: bars };
  }, [transactions]);

  const TARGET_SAVINGS = 200000;
  const totalSavings = transactions.reduce((acc, t) => acc + (t.type === "income" ? t.amount : -t.amount), 0);
  const savingsProgress = Math.min((totalSavings / TARGET_SAVINGS) * 100, 100);

  const incomeDiff = currentIncome - prevIncome;
  const expenseDiff = currentExpense - prevExpense;

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-semibold text-foreground tracking-tighter">Insights</h2>
        <p className="text-muted-foreground mt-1.5 font-medium text-sm leading-relaxed">
          A closer look at your habits.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none col-span-2 overflow-hidden relative transition-colors">
          <CardContent className="p-8 pb-0 h-full flex flex-col justify-between">
            <div className="absolute top-8 right-8 bg-muted p-3 rounded-2xl">
              <Theater className="h-6 w-6 text-muted-foreground hover:text-foreground transition-colors" />
            </div>
            <div>
              <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide">
                Top Category
              </span>
              <h3 className="text-2xl font-bold text-foreground mt-6">Where you spend the most</h3>
              <p className="text-muted-foreground text-sm mt-1">{highestCategory[0]}</p>
            </div>

            <div className="mt-8 relative z-10 flex flex-col md:flex-row gap-8 items-end w-full">
              <div className="mb-8 shrink-0">
                <p className="text-sm font-medium text-muted-foreground">Monthly Total</p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-[42px] font-bold text-primary leading-none">{formatCurrency(Number(highestCategory[1]))}</span>
                </div>
              </div>

              <div className="flex-1 w-full flex items-end justify-between h-[120px] gap-2 md:gap-4 ml-auto max-w-[400px]">
                {miniBarData.map((b, i) => (
                  <div key={i} className={`w-full rounded-t-sm ${b.fill ? "bg-primary" : "bg-muted"}`} style={{ height: `${Math.max((b.value / b.max) * 100, 5)}%` }} title={b.name} />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Comparison */}
        <Card className="rounded-2xl border-transparent dark:border-border bg-card shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] dark:shadow-none col-span-1 transition-colors">
          <CardContent className="p-8">
            <div className="bg-primary/10 p-3 rounded-xl w-fit mb-6">
              <div className="h-4 w-4 text-primary flex items-center justify-center">→</div>
            </div>
            <h3 className="text-xl font-bold text-foreground">Monthly Comparison</h3>
            <p className="text-muted-foreground text-sm mt-1 mb-8">Versus Previous Period</p>

            <div className="space-y-4">
              <div className="bg-muted/50 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Cash Out</p>
                  <p className="text-lg font-bold text-foreground mt-1">{formatCurrency(currentExpense)}</p>
                </div>
                <span className={`${expenseDiff <= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"} px-3 py-1 text-sm font-semibold rounded-full`}>
                  {expenseDiff > 0 ? "+" : ""}{formatCurrency(expenseDiff)}
                </span>
              </div>
              <div className="bg-muted/50 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Cash In</p>
                  <p className="text-lg font-bold text-foreground mt-1">{formatCurrency(currentIncome)}</p>
                </div>
                <span className={`${incomeDiff >= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"} px-3 py-1 text-sm font-semibold rounded-full`}>
                  {incomeDiff > 0 ? "+" : ""}{formatCurrency(incomeDiff)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-2 text-primary text-sm font-semibold">
              <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px]">✓</div>
              Healthy Net Margin
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="w-full bg-[#0351ce] rounded-[24px] p-8 md:p-12 text-white relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 w-64 h-full bg-[#1b65d6] transform skew-x-[-20deg] translate-x-20 z-0"></div>
        <div className="absolute right-12 bottom-0 w-32 h-32 bg-[#3b7eed] opacity-50 z-0"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-blue-200 text-xs font-bold tracking-widest uppercase mb-4">
              Savings Goal
            </div>
            <h3 className="text-4xl font-bold mb-4">Emergency Fund</h3>
            <p className="text-blue-100 text-lg mb-8 leading-relaxed">
              You've successfully saved {savingsProgress.toFixed(0)}% of your {formatCurrency(TARGET_SAVINGS)} target. Keep up the momentum!
            </p>

            <div className="w-full max-w-md">
              <div className="h-3 w-full bg-[#1a64d6] rounded-full overflow-hidden mb-3">
                <div className="h-full bg-white rounded-full transition-all duration-1000 ease-in-out" style={{ width: `${savingsProgress}%` }}></div>
              </div>
              <div className="flex justify-between text-sm font-medium">
                <span>{formatCurrency(totalSavings)}</span>
                <span className="text-blue-200">{formatCurrency(TARGET_SAVINGS)}</span>
              </div>
            </div>
          </div>

          <div className="relative w-48 h-48 md:w-56 md:h-56 shrink-0 flex items-center justify-center rounded-full border-[12px] border-[#1a64d6] z-10 bg-gradient-to-br from-[#1a64d6] to-[#0f4aab] shadow-inner">
            <div className="absolute top-2 right-2 bg-white text-[#0351ce] p-2 rounded-full shadow-lg">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">{savingsProgress.toFixed(0)}%</div>
              <div className="text-[10px] font-bold tracking-widest uppercase text-blue-200 mt-1">Completed</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-transparent dark:border-border shadow-[0_2px_10px_-3px_rgba(6,81,237,0.06)] dark:shadow-none bg-card transition-colors">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="bg-muted p-2 rounded shadow-sm shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Actionable Insight</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Unusually high spending in {highestCategory[0]} this month.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-transparent dark:border-border shadow-[0_2px_10px_-3px_rgba(6,81,237,0.06)] dark:shadow-none bg-card transition-colors">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="bg-muted p-2 rounded shadow-sm shrink-0">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Saving Tip</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Cutting your {highestCategory[0]} spend by 10% saves {formatCurrency(Number(highestCategory[1]) * 0.10)}/mo.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-transparent dark:border-border shadow-[0_2px_10px_-3px_rgba(6,81,237,0.06)] dark:shadow-none bg-card transition-colors">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="bg-muted p-2 rounded shadow-sm shrink-0">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Projection</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Projected trajectory puts you at {formatCurrency(totalSavings * 1.5)} by year-end.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
