import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Target,
  Plus,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { Link } from "wouter";
import type { Transaction, Goal, Category } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

function formatCurrency(amount: number | string) {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue,
  isLoading 
}: { 
  title: string;
  value: string;
  icon: typeof TrendingUp;
  trend?: "up" | "down";
  trendValue?: string;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-32" />
            </div>
            <Skeleton className="h-12 w-12 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {trend && trendValue && (
              <div className={`flex items-center gap-1 text-xs ${trend === "up" ? "text-chart-1" : "text-destructive"}`}>
                {trend === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                <span>{trendValue} this month</span>
              </div>
            )}
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            trend === "up" ? "bg-chart-1/10" : trend === "down" ? "bg-destructive/10" : "bg-primary/10"
          }`}>
            <Icon className={`w-6 h-6 ${
              trend === "up" ? "text-chart-1" : trend === "down" ? "text-destructive" : "text-primary"
            }`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentTransactionItem({ 
  transaction,
  categories
}: { 
  transaction: Transaction;
  categories: Category[];
}) {
  const category = categories.find(c => c.id === transaction.categoryId);
  const isIncome = transaction.type === "income";
  const amount = parseFloat(transaction.amount);

  return (
    <div className="flex items-center justify-between p-3 rounded-lg hover-elevate bg-muted/30" data-testid={`transaction-item-${transaction.id}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isIncome ? "bg-chart-1/10" : "bg-muted"
        }`}>
          {isIncome ? (
            <TrendingUp className="w-5 h-5 text-chart-1" />
          ) : (
            <TrendingDown className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className="font-medium text-sm">{transaction.description}</p>
          <p className="text-xs text-muted-foreground">
            {category?.name || "Uncategorized"} • {formatDistanceToNow(new Date(transaction.date), { addSuffix: true })}
          </p>
        </div>
      </div>
      <span className={`font-semibold ${isIncome ? "text-chart-1" : "text-foreground"}`}>
        {isIncome ? "+" : "-"}{formatCurrency(Math.abs(amount))}
      </span>
    </div>
  );
}

function GoalProgressCard({ goal }: { goal: Goal }) {
  const current = parseFloat(goal.currentAmount);
  const target = parseFloat(goal.targetAmount);
  const progress = target > 0 ? (current / target) * 100 : 0;

  return (
    <div className="p-4 rounded-xl bg-muted/30 space-y-3" data-testid={`goal-card-${goal.id}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Target className="w-4 h-4 text-primary" />
          </div>
          <span className="font-medium text-sm">{goal.name}</span>
        </div>
        <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-2" />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatCurrency(current)}</span>
        <span>{formatCurrency(target)}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", "recent"],
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const recentTransactions = transactions.slice(0, 5);
  const activeGoals = goals.filter(g => !g.isCompleted).slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Your household finances at a glance</p>
        </div>
        <Button asChild data-testid="button-add-transaction">
          <Link href="/transactions">
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Link>
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Balance"
          value={formatCurrency(stats?.totalBalance || 0)}
          icon={Wallet}
          isLoading={statsLoading}
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(stats?.monthlyIncome || 0)}
          icon={TrendingUp}
          trend="up"
          trendValue={formatCurrency(stats?.monthlyIncome || 0)}
          isLoading={statsLoading}
        />
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(stats?.monthlyExpenses || 0)}
          icon={TrendingDown}
          trend="down"
          trendValue={formatCurrency(stats?.monthlyExpenses || 0)}
          isLoading={statsLoading}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle className="text-lg">Recent Transactions</CardTitle>
            <Button variant="ghost" size="sm" asChild data-testid="link-view-all-transactions">
              <Link href="/transactions">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {transactionsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))
            ) : recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center mb-3">
                  <Wallet className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">No transactions yet</p>
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href="/transactions">Add your first transaction</Link>
                </Button>
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <RecentTransactionItem key={tx.id} transaction={tx} categories={categories} />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle className="text-lg">Active Goals</CardTitle>
            <Button variant="ghost" size="sm" asChild data-testid="link-view-all-goals">
              <Link href="/goals">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {goalsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 rounded-xl bg-muted/30 space-y-3">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-8 h-8 rounded-lg" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-2 w-full" />
                </div>
              ))
            ) : activeGoals.length === 0 ? (
              <div className="text-center py-6">
                <div className="w-10 h-10 mx-auto rounded-full bg-muted flex items-center justify-center mb-2">
                  <Target className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">No active goals</p>
                <Button variant="outline" size="sm" className="mt-2" asChild>
                  <Link href="/goals">Create a goal</Link>
                </Button>
              </div>
            ) : (
              activeGoals.map((goal) => (
                <GoalProgressCard key={goal.id} goal={goal} />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
