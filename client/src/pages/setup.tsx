import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Home,
  Users,
  Heart,
  Building2,
  Wallet,
  ArrowRight
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const currencies = [
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "GBP", label: "British Pound (£)" },
  { value: "CAD", label: "Canadian Dollar (C$)" },
  { value: "AUD", label: "Australian Dollar (A$)" },
  { value: "JPY", label: "Japanese Yen (¥)" },
  { value: "INR", label: "Indian Rupee (₹)" },
];

const householdTypes = [
  { value: "couple", label: "Couple", icon: Heart, description: "Share finances with your partner" },
  { value: "family", label: "Family", icon: Home, description: "Manage family finances together" },
  { value: "roommates", label: "Roommates", icon: Building2, description: "Split expenses with roommates" },
  { value: "other", label: "Other", icon: Users, description: "Custom household setup" },
];

const setupSchema = z.object({
  name: z.string().min(1, "Household name is required"),
  description: z.string().optional(),
  currency: z.string().min(1, "Currency is required"),
});

type SetupFormData = z.infer<typeof setupSchema>;

export default function SetupPage() {
  const [selectedType, setSelectedType] = useState<string>("");
  const { toast } = useToast();

  const form = useForm<SetupFormData>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      name: "",
      description: "",
      currency: "USD",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: SetupFormData) => {
      return apiRequest("POST", "/api/household", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/household"] });
      toast({ title: "Household created successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to create household", variant: "destructive" });
    },
  });

  const onSubmit = (data: SetupFormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">HouseholdFinance</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="sm" asChild data-testid="button-logout">
                <a href="/api/logout">Sign out</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-3xl font-bold">Welcome to HouseholdFinance</h1>
            <p className="text-lg text-muted-foreground">
              Let's set up your household to start managing finances together.
            </p>
          </div>

          {!selectedType ? (
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-center">What type of household are you setting up?</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {householdTypes.map((type) => (
                  <Card 
                    key={type.value}
                    className="cursor-pointer hover-elevate transition-all"
                    onClick={() => {
                      setSelectedType(type.value);
                      form.setValue("description", type.description);
                    }}
                    data-testid={`card-type-${type.value}`}
                  >
                    <CardContent className="p-6 text-center space-y-3">
                      <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 flex items-center justify-center">
                        <type.icon className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{type.label}</h3>
                        <p className="text-sm text-muted-foreground">{type.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Create Your Household</CardTitle>
                <CardDescription>
                  Give your household a name and choose your preferred currency.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Household Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., The Smith Family" 
                              {...field}
                              data-testid="input-setup-name"
                            />
                          </FormControl>
                          <FormDescription>
                            Choose a name that represents your household.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Currency</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-setup-currency">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem key={currency.value} value={currency.value}>
                                  {currency.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            All transactions will be displayed in this currency.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex items-center gap-3 pt-4">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => setSelectedType("")}
                      >
                        Back
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createMutation.isPending}
                        className="flex-1"
                        data-testid="button-create-household"
                      >
                        {createMutation.isPending ? "Creating..." : (
                          <>
                            Create Household
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
