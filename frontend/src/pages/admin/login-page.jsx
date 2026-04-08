import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { adminNavigation } from "@/data/navigation";
import { useAuth } from "@/hooks/use-auth";
import { getFirstAccessibleAdminPath, hasAdminPortalAccess } from "@/lib/access";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "admin@library.local",
      password: "password",
    },
  });

  async function handleSubmit(values) {
    const user = await login(values);

    if (!hasAdminPortalAccess(user, adminNavigation)) {
      navigate("/", { replace: true });
      return;
    }

    const fallbackPath = getFirstAccessibleAdminPath(user, adminNavigation);
    navigate(location.state?.from?.pathname || fallbackPath, { replace: true });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Admin Sign In</CardTitle>
        <CardDescription>
          Use your library operations account to access cataloging and reporting tools.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField>
            <FormLabel>Email</FormLabel>
            <Input type="email" {...form.register("email")} />
            <FormMessage>{form.formState.errors.email?.message}</FormMessage>
          </FormField>
          <FormField>
            <FormLabel>Password</FormLabel>
            <Input type="password" {...form.register("password")} />
            <FormMessage>{form.formState.errors.password?.message}</FormMessage>
          </FormField>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
