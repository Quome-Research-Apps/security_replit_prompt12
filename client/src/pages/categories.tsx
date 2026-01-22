import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Plus, 
  FolderOpen,
  Trash2,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Home,
  Car,
  Utensils,
  Briefcase,
  Heart,
  Plane,
  Gamepad2,
  GraduationCap,
  Stethoscope
} from "lucide-react";
import type { Category } from "@shared/schema";

const iconOptions = [
  { value: "folder", label: "Folder", icon: FolderOpen },
  { value: "shopping-cart", label: "Shopping", icon: ShoppingCart },
  { value: "home", label: "Home", icon: Home },
  { value: "car", label: "Transport", icon: Car },
  { value: "utensils", label: "Food", icon: Utensils },
  { value: "briefcase", label: "Work", icon: Briefcase },
  { value: "heart", label: "Health", icon: Heart },
  { value: "plane", label: "Travel", icon: Plane },
  { value: "gamepad", label: "Entertainment", icon: Gamepad2 },
  { value: "graduation", label: "Education", icon: GraduationCap },
  { value: "stethoscope", label: "Medical", icon: Stethoscope },
];

const colorOptions = [
  { value: "gray", label: "Gray", class: "bg-gray-500" },
  { value: "red", label: "Red", class: "bg-red-500" },
  { value: "orange", label: "Orange", class: "bg-orange-500" },
  { value: "yellow", label: "Yellow", class: "bg-yellow-500" },
  { value: "green", label: "Green", class: "bg-green-500" },
  { value: "teal", label: "Teal", class: "bg-teal-500" },
  { value: "blue", label: "Blue", class: "bg-blue-500" },
  { value: "purple", label: "Purple", class: "bg-purple-500" },
  { value: "pink", label: "Pink", class: "bg-pink-500" },
];

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  icon: z.string().min(1, "Icon is required"),
  color: z.string().min(1, "Color is required"),
  type: z.enum(["income", "expense"]),
});

type CategoryFormData = z.infer<typeof categorySchema>;

function getIconComponent(iconName: string) {
  const iconOption = iconOptions.find(o => o.value === iconName);
  return iconOption?.icon || FolderOpen;
}

function getColorClass(colorName: string) {
  const colorOption = colorOptions.find(o => o.value === colorName);
  return colorOption?.class || "bg-gray-500";
}

function AddCategoryDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      icon: "folder",
      color: "gray",
      type: "expense",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      return apiRequest("POST", "/api/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Category created successfully" });
      form.reset();
      setOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to create category", variant: "destructive" });
    },
  });

  const onSubmit = (data: CategoryFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-category">
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Category</DialogTitle>
          <DialogDescription>
            Add a new category to organize your transactions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Groceries" 
                      {...field}
                      data-testid="input-category-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category-icon">
                        <SelectValue placeholder="Select icon" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {iconOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <option.icon className="w-4 h-4" />
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category-color">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {colorOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-full ${option.class}`} />
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                data-testid="button-submit-category"
              >
                {createMutation.isPending ? "Creating..." : "Create Category"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryCard({ category, onDelete }: { category: Category; onDelete: (id: string) => void }) {
  const IconComponent = getIconComponent(category.icon);
  const colorClass = getColorClass(category.color);
  const isIncome = category.type === "income";

  return (
    <div 
      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover-elevate gap-4"
      data-testid={`category-card-${category.id}`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${colorClass}`}>
          <IconComponent className="w-5 h-5" />
        </div>
        <div>
          <p className="font-medium">{category.name}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {isIncome ? (
              <TrendingUp className="w-3 h-3 text-chart-1" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>{isIncome ? "Income" : "Expense"}</span>
          </div>
        </div>
      </div>
      <Button 
        variant="ghost" 
        size="icon"
        onClick={() => onDelete(category.id)}
        data-testid={`button-delete-category-${category.id}`}
      >
        <Trash2 className="w-4 h-4 text-muted-foreground" />
      </Button>
    </div>
  );
}

export default function CategoriesPage() {
  const { toast } = useToast();

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Category deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete category", variant: "destructive" });
    },
  });

  const expenseCategories = categories.filter(c => c.type === "expense");
  const incomeCategories = categories.filter(c => c.type === "income");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-muted-foreground">Organize your transactions with custom categories</p>
        </div>
        <AddCategoryDialog />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <FolderOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg mb-2">No categories yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Create categories to better organize and track your transactions.
            </p>
            <AddCategoryDialog />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-semibold">Expense Categories ({expenseCategories.length})</h2>
            </div>
            {expenseCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No expense categories yet</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {expenseCategories.map((cat) => (
                  <CategoryCard 
                    key={cat.id} 
                    category={cat} 
                    onDelete={(id) => deleteMutation.mutate(id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-chart-1" />
              <h2 className="text-lg font-semibold">Income Categories ({incomeCategories.length})</h2>
            </div>
            {incomeCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No income categories yet</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {incomeCategories.map((cat) => (
                  <CategoryCard 
                    key={cat.id} 
                    category={cat} 
                    onDelete={(id) => deleteMutation.mutate(id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
