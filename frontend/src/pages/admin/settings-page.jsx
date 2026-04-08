import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const schema = z.object({
  library_name: z.string().min(1, "Library name is required."),
  library_code: z.string().min(1, "Library code is required."),
  contact_email: z.string().email("Valid email required."),
  contact_phone: z.string().optional().nullable(),
  default_language: z.string().min(1, "Default language is required."),
  max_search_results: z.coerce.number().min(1).max(100),
  allow_guest_view: z.string(),
  catalog_notice: z.string().optional().nullable(),
});

export function SettingsPage() {
  const { data } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await api.get("/settings")).data.data,
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      library_name: "",
      library_code: "",
      contact_email: "",
      contact_phone: "",
      default_language: "English",
      max_search_results: 24,
      allow_guest_view: "true",
      catalog_notice: "",
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        ...data,
        allow_guest_view: String(data.allow_guest_view),
      });
    }
  }, [data, form]);

  const mutation = useMutation({
    mutationFn: async (values) =>
      api.put("/settings", {
        ...values,
        allow_guest_view: values.allow_guest_view === "true",
      }),
    onSuccess: () => toast.success("Settings updated."),
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Adjust general catalog behavior and public-facing library details."
      />

      <Card>
        <CardHeader>
          <CardTitle>Library Settings</CardTitle>
          <CardDescription>These values feed the public catalog experience and default search behavior.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            {[
              ["library_name", "Library Name"],
              ["library_code", "Library Code"],
              ["contact_email", "Contact Email"],
              ["contact_phone", "Contact Phone"],
              ["default_language", "Default Language"],
              ["max_search_results", "Max Search Results"],
            ].map(([name, label]) => (
              <FormField key={name}>
                <FormLabel>{label}</FormLabel>
                <Input {...form.register(name)} />
                <FormMessage>{form.formState.errors[name]?.message}</FormMessage>
              </FormField>
            ))}

            <FormField>
              <FormLabel>Allow Guest View</FormLabel>
              <Select {...form.register("allow_guest_view")}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </Select>
            </FormField>

            <FormField className="md:col-span-2">
              <FormLabel>Catalog Notice</FormLabel>
              <Textarea {...form.register("catalog_notice")} />
              <FormMessage>{form.formState.errors.catalog_notice?.message}</FormMessage>
            </FormField>

            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
