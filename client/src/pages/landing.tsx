import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Wallet, 
  Target, 
  Users, 
  TrendingUp, 
  Shield, 
  BarChart3,
  ArrowRight,
  Check
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Shared Household",
    description: "Create a shared financial space for your family, partner, or roommates with real-time collaboration.",
  },
  {
    icon: TrendingUp,
    title: "Transaction Tracking",
    description: "Log income and expenses together. See who spent what and keep everyone accountable.",
  },
  {
    icon: Target,
    title: "Shared Goals",
    description: "Set savings targets together and track progress. Whether it's a vacation or emergency fund.",
  },
  {
    icon: BarChart3,
    title: "Visual Analytics",
    description: "Beautiful charts and insights help you understand spending patterns at a glance.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your financial data is encrypted and only visible to household members you invite.",
  },
  {
    icon: Wallet,
    title: "Budget Categories",
    description: "Organize spending with custom categories. Set budgets and get alerts when you're close to limits.",
  },
];

const benefits = [
  "Free forever for basic use",
  "No credit card required",
  "Invite unlimited household members",
  "Real-time sync across devices",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">HouseholdFinance</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">
                Features
              </a>
              <a href="#benefits" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-benefits">
                Benefits
              </a>
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button asChild data-testid="button-login-header">
                <a href="/api/login">Sign in</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                    <span className="font-serif">Manage finances</span>
                    <br />
                    <span className="text-primary">together.</span>
                  </h1>
                  <p className="text-lg sm:text-xl text-muted-foreground max-w-xl">
                    A shared financial dashboard for couples, families, and roommates. 
                    Track spending, set goals, and build financial transparency with the people you share life with.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" asChild className="text-base" data-testid="button-get-started">
                    <a href="/api/login">
                      Get Started Free
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {benefits.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-chart-2/20 rounded-3xl blur-3xl" />
                <Card className="relative overflow-hidden">
                  <CardContent className="p-6 sm:p-8">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Balance</p>
                          <p className="text-3xl font-bold">$12,450.00</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-primary" />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-accent/50">
                          <p className="text-sm text-muted-foreground">Income</p>
                          <p className="text-xl font-semibold text-chart-1">+$5,200</p>
                        </div>
                        <div className="p-4 rounded-xl bg-accent/50">
                          <p className="text-sm text-muted-foreground">Expenses</p>
                          <p className="text-xl font-semibold text-destructive">-$3,450</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Vacation Fund</span>
                          <span className="font-medium">75%</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-3/4 bg-primary rounded-full" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        {[
                          { name: "Groceries", amount: "-$234.50", user: "Sarah" },
                          { name: "Salary", amount: "+$2,500.00", user: "Mike" },
                          { name: "Utilities", amount: "-$145.00", user: "Sarah" },
                        ].map((tx, i) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                {tx.user[0]}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{tx.name}</p>
                                <p className="text-xs text-muted-foreground">{tx.user}</p>
                              </div>
                            </div>
                            <span className={`font-medium text-sm ${tx.amount.startsWith('+') ? 'text-chart-1' : 'text-foreground'}`}>
                              {tx.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold font-serif">
                Everything you need for shared finances
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Built for real households with real money conversations. Simple, transparent, and collaborative.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="hover-elevate transition-all duration-200">
                  <CardContent className="p-6 space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-3xl sm:text-4xl font-bold font-serif">
              Ready to take control together?
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of households who have transformed their financial conversations.
            </p>
            <Button size="lg" asChild className="text-base" data-testid="button-cta-bottom">
              <a href="/api/login">
                Start Managing Together
                <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <Wallet className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-medium">HouseholdFinance</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} HouseholdFinance. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
