import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { BorrowTransactionStatusBadge } from "@/components/shared/borrow-transaction-status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const schema = z.object({
  return_date: z.string().min(1, "Return date is required."),
  remarks: z.string().optional().nullable(),
});

export function ReturnBookPage() {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["borrow-transaction", transactionId],
    queryFn: async () => (await api.get(`/borrow-transactions/${transactionId}`)).data.data,
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      return_date: new Date().toISOString().slice(0, 10),
      remarks: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values) => api.post(`/borrow-transactions/${transactionId}/return`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["borrow-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["holdings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast.success("Book returned successfully.");
      navigate("/admin/borrow-transactions");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Circulation"
        title="Return Book"
        description="Record the return date and close the active loan."
      />

      <Card>
        <CardHeader>
          <CardTitle>Transaction Details</CardTitle>
          <CardDescription>Review the borrower and holding details before confirming the return.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Borrower</p>
            <p className="font-medium">{data.borrower_name}</p>
            <p className="text-sm text-muted-foreground">{data.borrower_id_number || data.borrower_email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Status</p>
            <div className="mt-2">
              <BorrowTransactionStatusBadge status={data.status} />
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Holding</p>
            <p className="font-medium">{data.holding?.material_title}</p>
            <p className="text-sm text-muted-foreground">
              {data.holding?.accession_number} • {data.holding?.barcode}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Borrowed / Due</p>
            <p className="font-medium">{formatDate(data.borrow_date)}</p>
            <p className="text-sm text-muted-foreground">Due {formatDate(data.due_date)}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Return Form</CardTitle>
          <CardDescription>Confirm the physical return and add circulation notes if needed.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField>
              <FormLabel>Return Date</FormLabel>
              <Input type="date" {...form.register("return_date")} />
              <FormMessage>{form.formState.errors.return_date?.message}</FormMessage>
            </FormField>

            <div className="rounded-[var(--radius-md)] border border-border bg-muted/40 p-4 text-sm">
              <p className="font-medium">Current Due Date</p>
              <p className="text-muted-foreground">{formatDate(data.due_date)}</p>
              {data.days_overdue > 0 ? (
                <p className="mt-2 text-rose-600">{data.days_overdue} days overdue</p>
              ) : null}
            </div>

            <FormField className="md:col-span-2">
              <FormLabel>Remarks</FormLabel>
              <Textarea {...form.register("remarks")} />
              <FormMessage>{form.formState.errors.remarks?.message}</FormMessage>
            </FormField>

            <div className="md:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate("/admin/borrow-transactions")}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Processing..." : "Confirm Return"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
