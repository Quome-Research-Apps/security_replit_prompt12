import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { 
  UserPlus, 
  Users,
  Crown,
  Shield,
  User,
  Trash2,
  Mail
} from "lucide-react";
import type { HouseholdMember } from "@shared/schema";
import type { User as AuthUser } from "@shared/models/auth";
import { formatDistanceToNow } from "date-fns";

type MemberWithUser = HouseholdMember & {
  user?: AuthUser;
};

const inviteSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type InviteFormData = z.infer<typeof inviteSchema>;

function getRoleIcon(role: string) {
  switch (role) {
    case "owner":
      return Crown;
    case "admin":
      return Shield;
    default:
      return User;
  }
}

function getRoleBadgeVariant(role: string): "default" | "secondary" | "outline" {
  switch (role) {
    case "owner":
      return "default";
    case "admin":
      return "secondary";
    default:
      return "outline";
  }
}

function InviteMemberDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: InviteFormData) => {
      return apiRequest("POST", "/api/household/invite", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/household/members"] });
      toast({ title: "Invitation sent successfully" });
      form.reset();
      setOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to send invitation", variant: "destructive" });
    },
  });

  const onSubmit = (data: InviteFormData) => {
    inviteMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-invite-member">
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Household Member</DialogTitle>
          <DialogDescription>
            Send an invitation to add someone to your household. They'll need to sign up or log in to join.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="partner@example.com" 
                        className="pl-9"
                        {...field}
                        data-testid="input-invite-email"
                      />
                    </div>
                  </FormControl>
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
                disabled={inviteMutation.isPending}
                data-testid="button-submit-invite"
              >
                {inviteMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function MemberCard({ 
  member, 
  onRemove,
  canRemove 
}: { 
  member: MemberWithUser; 
  onRemove: (id: string) => void;
  canRemove: boolean;
}) {
  const RoleIcon = getRoleIcon(member.role);
  const user = member.user;

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.email || "Unknown User";
  };

  return (
    <div 
      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover-elevate gap-4"
      data-testid={`member-card-${member.id}`}
    >
      <div className="flex items-center gap-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={user?.profileImageUrl || undefined} alt={getDisplayName()} />
          <AvatarFallback className="bg-primary text-primary-foreground">
            {getInitials()}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium">{getDisplayName()}</p>
            <Badge variant={getRoleBadgeVariant(member.role)} className="capitalize">
              <RoleIcon className="w-3 h-3 mr-1" />
              {member.role}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          {member.joinedAt && (
            <p className="text-xs text-muted-foreground">
              Joined {formatDistanceToNow(new Date(member.joinedAt), { addSuffix: true })}
            </p>
          )}
        </div>
      </div>
      {canRemove && member.role !== "owner" && (
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => onRemove(member.id)}
          data-testid={`button-remove-member-${member.id}`}
        >
          <Trash2 className="w-4 h-4 text-muted-foreground" />
        </Button>
      )}
    </div>
  );
}

export default function MembersPage() {
  const { toast } = useToast();

  const { data: members = [], isLoading } = useQuery<MemberWithUser[]>({
    queryKey: ["/api/household/members"],
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/household/members/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/household/members"] });
      toast({ title: "Member removed from household" });
    },
    onError: () => {
      toast({ title: "Failed to remove member", variant: "destructive" });
    },
  });

  const currentUserIsOwner = members.some(m => m.role === "owner");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Household Members</h1>
          <p className="text-muted-foreground">Manage who has access to your shared finances</p>
        </div>
        <InviteMemberDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Members ({members.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-muted/30">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))
          ) : members.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg mb-2">No members yet</h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                Invite your partner, family members, or roommates to start managing finances together.
              </p>
              <InviteMemberDialog />
            </div>
          ) : (
            members.map((member) => (
              <MemberCard 
                key={member.id} 
                member={member}
                onRemove={(id) => removeMutation.mutate(id)}
                canRemove={currentUserIsOwner}
              />
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Roles & Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">Owner</p>
              <p className="text-sm text-muted-foreground">
                Full control over the household. Can manage members, settings, and all financial data.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-secondary-foreground" />
            </div>
            <div>
              <p className="font-medium">Admin</p>
              <p className="text-sm text-muted-foreground">
                Can manage transactions, goals, and categories. Can invite new members.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Member</p>
              <p className="text-sm text-muted-foreground">
                Can view all data and add transactions. Can contribute to goals.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
