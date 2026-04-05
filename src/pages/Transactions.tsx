import { useState, useMemo } from "react";
import { useTransactions } from "@/context/TransactionContext";
import { formatCurrency } from "@/lib/dashboardUtils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus, Trash2, ShoppingBag, Utensils, Home, Briefcase, TrendingUp } from "lucide-react";

export default function Transactions() {
  const { transactions, addTransaction, deleteTransaction, role } = useTransactions();
  
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [sortBy, setSortBy] = useState<"newest" | "highest">("newest");
  const [page, setPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const PAGE_SIZE = 10;
  
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    category: "",
    type: "expense" as "income" | "expense",
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.category) return;

    addTransaction({
      description: formData.description,
      amount: Number(formData.amount),
      date: formData.date,
      category: formData.category,
      type: formData.type,
    });
    setShowAddForm(false);
    setFormData({ ...formData, description: "", amount: "", category: "" });
  };

  const sortedTransactions = useMemo(() => {
    let result = [];
    for (let i = 0; i < transactions.length; i++) {
      let t = transactions[i];
      
      let matchesSearch = false;
      if (t.description.toLowerCase().includes(search.toLowerCase())) {
        matchesSearch = true;
      } else if (t.category.toLowerCase().includes(search.toLowerCase())) {
        matchesSearch = true;
      }

      let matchesType = false;
      if (filterType === "all") {
        matchesType = true;
      } else if (t.type === filterType) {
        matchesType = true;
      }

      if (matchesSearch) {
        if (matchesType) {
          result.push(t);
        }
      }
    }

    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === "highest") {
      result.sort((a, b) => b.amount - a.amount);
    }
    
    return result;
  }, [transactions, search, filterType, sortBy]);

  let totalPages = Math.ceil(sortedTransactions.length / PAGE_SIZE);
  if (totalPages === 0) {
    totalPages = 1;
  }

  const paginatedTransactions = useMemo(() => {
    let start = (page - 1) * PAGE_SIZE;
    let end = start + PAGE_SIZE;
    let paginated = [];
    for (let i = start; i < end; i++) {
      if (sortedTransactions[i]) {
        paginated.push(sortedTransactions[i]);
      }
    }
    return paginated;
  }, [sortedTransactions, page]);

  const getCategoryIcon = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes("shop") || c.includes("tech")) return <ShoppingBag className="h-4 w-4" />;
    if (c.includes("food") || c.includes("din")) return <Utensils className="h-4 w-4" />;
    if (c.includes("house") || c.includes("rent")) return <Home className="h-4 w-4" />;
    if (c.includes("salary") || c.includes("work")) return <Briefcase className="h-4 w-4" />;
    if (c.includes("invest")) return <TrendingUp className="h-4 w-4" />;
    return <ShoppingBag className="h-4 w-4" />;
  };

  const getCategoryColor = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes("shop") || c.includes("tech")) return "bg-primary/10 text-primary";
    if (c.includes("food") || c.includes("din")) return "bg-warning/10 text-warning";
    if (c.includes("house") || c.includes("rent")) return "bg-secondary text-secondary-foreground dark:bg-secondary/50";
    if (c.includes("salary") || c.includes("work")) return "bg-success/10 text-success";
    if (c.includes("invest")) return "bg-primary/20 text-primary font-semibold";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold text-foreground tracking-tighter">Activity</h2>
          <p className="text-muted-foreground mt-1.5 font-medium text-sm">
            Your recent transactions and history.
          </p>
        </div>
        {role === "admin" && (
          <Button onClick={() => setShowAddForm(!showAddForm)} className="rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-md gap-2 h-10 px-6">
            <Plus className="h-4 w-4" /> Add
          </Button>
        )}
      </div>

      {showAddForm && role === "admin" && (
        <form onSubmit={handleAdd} className="bg-card rounded-2xl border border-border p-6 flex flex-wrap gap-4 items-end shadow-sm animate-in fade-in slide-in-from-top-4 transition-colors">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Description</label>
            <Input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 bg-muted/50 border-border text-foreground rounded-full" placeholder="e.g. Apple Store" />
          </div>
          <div className="w-32">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Amount</label>
            <Input required type="number" 
              value={formData.amount} 
              onChange={e => setFormData({...formData, amount: e.target.value})} 
              className="mt-1 bg-muted/50 border-border text-foreground rounded-full" 
              placeholder="e.g. 50" />
          </div>
          <div className="w-36">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Category</label>
            <Input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="mt-1 bg-muted/50 border-border text-foreground rounded-full" placeholder="e.g. Dining" />
          </div>
          <div className="w-32">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Type</label>
            <Select value={formData.type} onValueChange={(val: "income" | "expense") => setFormData({...formData, type: val})}>
              <SelectTrigger className="mt-1 bg-muted/50 border-border text-foreground rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full">Save</Button>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by description or category..." 
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 bg-card border-border text-foreground rounded-full"
          />
        </div>
        
        <Select value={filterType} onValueChange={(val: "all" | "income" | "expense") => { setFilterType(val); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-[180px] bg-card border-border text-foreground rounded-full">
            <SelectValue placeholder="Filter type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="expense">Expense Only</SelectItem>
            <SelectItem value="income">Income Only</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(val: "newest" | "highest") => { setSortBy(val); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-[180px] bg-card border-border text-foreground rounded-full">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Sort by: Newest</SelectItem>
            <SelectItem value="highest">Sort by: Highest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden transition-colors flex flex-col min-h-[730px]">
        <div className="flex-1 overflow-auto">
          <Table>
          <TableHeader className="bg-muted/50 border-b border-border">
            <TableRow className="hover:bg-transparent border-transparent">
              <TableHead className="w-[130px] text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4">Date</TableHead>
              <TableHead className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4">Description</TableHead>
              <TableHead className="w-[160px] text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4">Category</TableHead>
              <TableHead className="w-[150px] text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4">Amount</TableHead>
              <TableHead className="w-[120px] text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4">Type</TableHead>
              {role === "admin" && <TableHead className="w-[80px] text-[10px] font-bold text-muted-foreground uppercase tracking-wider py-4 text-center">Action</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={role === "admin" ? 6 : 5} className="text-center py-12 text-muted-foreground">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((transaction) => {
                const isExpense = transaction.type === "expense";
                return (
                  <TableRow key={transaction.id} className="hover:bg-muted/50 border-b border-border/50">
                    <TableCell>
                      <div className="font-semibold text-sm text-foreground">{new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${getCategoryColor(transaction.category)}`}>
                          {getCategoryIcon(transaction.category)}
                        </div>
                        <span className="font-medium text-foreground text-sm">{transaction.description}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(transaction.category)}`}>
                        {transaction.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className={`font-semibold text-sm ${isExpense ? "text-destructive" : "text-success"}`}>
                        {isExpense ? "-" : "+"}{formatCurrency(transaction.amount)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${isExpense ? "border-destructive/20 text-destructive bg-destructive/10" : "border-success/20 text-success bg-success/10"}`}>
                        {transaction.type}
                      </span>
                    </TableCell>
                    {role === "admin" && (
                      <TableCell className="text-center">
                        <Button 
                           variant="ghost" 
                           size="icon" 
                           className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                           onClick={() => deleteTransaction(transaction.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        </div>
        
        <div className="p-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground bg-muted/30 mt-auto">
          <div>Showing {Math.min(sortedTransactions.length, (page - 1) * PAGE_SIZE + 1)} to {Math.min(sortedTransactions.length, page * PAGE_SIZE)} of {sortedTransactions.length} transactions</div>
          <div className="flex gap-1 items-center">
            <Button 
              variant="outline" 
              size="sm" 
              className="h-8 w-8 p-0 border-border text-foreground bg-card hover:bg-muted disabled:opacity-50"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              &lt;
            </Button>
            <div className="px-2 font-medium">Page {page} of {totalPages}</div>
            <Button 
              variant="outline" 
              size="sm" 
              className="h-8 w-8 p-0 border-border text-foreground bg-card hover:bg-muted disabled:opacity-50"
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              &gt;
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
