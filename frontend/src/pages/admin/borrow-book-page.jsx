import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api-client";
import { BORROW_DURATION_OPTIONS, addLoanDuration, getDurationStateFromDays, toLoanDurationDays } from "@/lib/borrow-transactions";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const schema = z.object({
  borrower_name: z.string().min(1, "Borrower name is required."),
  borrower_email: z.union([z.string().email("A valid borrower email is required."), z.literal("")]),
  borrower_type: z.string().min(1, "Borrower type is required."),
  borrower_id_number: z.string().optional().nullable(),
  holding_id: z.string().min(1, "Holding copy is required."),
  borrow_date: z.string().min(1, "Borrow date is required."),
  due_date: z.string().min(1, "Due date is required."),
  remarks: z.string().optional().nullable(),
});

export function BorrowBookPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get("request_id");
  const [durationUnit, setDurationUnit] = useState("days");
  const [durationValue, setDurationValue] = useState(7);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      borrower_name: "",
      borrower_email: "",
      borrower_type: "student",
      borrower_id_number: "",
      holding_id: searchParams.get("holding_id") || "",
      borrow_date: new Date().toISOString().slice(0, 10),
      due_date: addLoanDuration(new Date().toISOString().slice(0, 10), "days", 7),
      remarks: "",
    },
  });

  const { data: holdings } = useQuery({
    queryKey: ["available-holdings"],
    queryFn: async () =>
      (await api.get("/holdings", {
        params: {
          status: "available",
          per_page: 100,
        },
      })).data.data,
  });

  const { data: pendingRequest } = useQuery({
    queryKey: ["borrow-request", requestId],
    enabled: Boolean(requestId),
    queryFn: async () => (await api.get(`/borrow-transactions/${requestId}`)).data.data,
  });

  const selectedHoldingId = form.watch("holding_id");
  const borrowDate = form.watch("borrow_date");
  const selectedHolding = useMemo(
    () => (holdings || []).find((holding) => String(holding.id) === selectedHoldingId),
    [holdings, selectedHoldingId]
  );

  useEffect(() => {
    form.setValue("due_date", addLoanDuration(borrowDate, durationUnit, durationValue), {
      shouldValidate: true,
    });
  }, [borrowDate, durationUnit, durationValue, form]);

  useEffect(() => {
    if (!pendingRequest) {
      return;
    }

    const durationState = getDurationStateFromDays(pendingRequest.loan_duration_days);
    const nextBorrowDate = new Date().toISOString().slice(0, 10);

    setDurationUnit(durationState.unit);
    setDurationValue(durationState.value);
    form.reset({
      borrower_name: pendingRequest.borrower_name || "",
      borrower_email: pendingRequest.borrower_email || "",
      borrower_type: pendingRequest.borrower_type || "student",
      borrower_id_number: pendingRequest.borrower_id_number || "",
      holding_id: pendingRequest.holding_id ? String(pendingRequest.holding_id) : "",
      borrow_date: nextBorrowDate,
      due_date: addLoanDuration(nextBorrowDate, durationState.unit, durationState.value),
      remarks: pendingRequest.remarks || "",
    });
  }, [form, pendingRequest]);

  const mutation = useMutation({
    mutationFn: async (values) => {
      const payload = {
        ...values,
        holding_id: Number(values.holding_id),
        borrower_email: values.borrower_email || null,
        borrower_id_number: values.borrower_id_number || null,
        loan_duration_days: toLoanDurationDays(durationUnit, durationValue),
        remarks: values.remarks || null,
      };

      if (requestId) {
        return api.put(`/borrow-transactions/${requestId}`, payload);
      }

      return api.post("/borrow-transactions", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["borrow-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["borrow-request", requestId] });
      queryClient.invalidateQueries({ queryKey: ["holdings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      toast.success(requestId ? "Borrow request processed." : "Borrow transaction created.");
      navigate("/admin/borrow-transactions");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Circulation"
        title={requestId ? "Process Borrow Request" : "Borrow Book"}
        description={requestId
          ? "Confirm a pending request, assign the holding copy, and issue the loan."
          : "Create a new loan transaction and compute the due date from a quick duration."}
      />

      {pendingRequest ? (
        <Card>
          <CardHeader>
            <CardTitle>Pending Request</CardTitle>
            <CardDescription>Review the student request before confirming the loan.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Borrower</p>
              <p className="font-medium">{pendingRequest.borrower_name}</p>
              <p className="text-sm text-muted-foreground">
                {pendingRequest.borrower_id_number || pendingRequest.borrower_email || "No ID or email"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Requested Loan Duration</p>
              <p className="font-medium">{pendingRequest.loan_duration_days} days</p>
              <p className="text-sm text-muted-foreground">
                Requested {formatDate(pendingRequest.created_at)}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Borrow Form</CardTitle>
          <CardDescription>
            {requestId
              ? "Finalize the request with a borrow date, due date, and the staff-confirmed holding."
              : "Record borrower details, select an available copy, and issue the loan."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField>
              <FormLabel>Borrower Name</FormLabel>
              <Input {...form.register("borrower_name")} />
              <FormMessage>{form.formState.errors.borrower_name?.message}</FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Borrower Email</FormLabel>
              <Input type="email" {...form.register("borrower_email")} />
              <FormMessage>{form.formState.errors.borrower_email?.message}</FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Borrower Type</FormLabel>
              <Select {...form.register("borrower_type")}>
                <option value="student">Student</option>
                <option value="guest">Guest</option>
                <option value="staff">Staff</option>
                <option value="faculty">Faculty</option>
              </Select>
              <FormMessage>{form.formState.errors.borrower_type?.message}</FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Borrower ID Number</FormLabel>
              <Input {...form.register("borrower_id_number")} />
              <FormMessage>{form.formState.errors.borrower_id_number?.message}</FormMessage>
            </FormField>

            <FormField className="md:col-span-2">
              <FormLabel>Holding Copy</FormLabel>
              <Select {...form.register("holding_id")}>
                <option value="">Select an available holding</option>
                {(holdings || []).map((holding) => (
                  <option key={holding.id} value={holding.id}>
                    {holding.material_title} • {holding.accession_number} • {holding.barcode}
                  </option>
                ))}
              </Select>
              <FormMessage>{form.formState.errors.holding_id?.message}</FormMessage>
            </FormField>

            {selectedHolding ? (
              <div className="md:col-span-2 rounded-[var(--radius-md)] border border-border bg-muted/40 p-4 text-sm">
                <p className="font-medium">{selectedHolding.material_title}</p>
                <p className="text-muted-foreground">
                  {selectedHolding.accession_number} • {selectedHolding.barcode} • {selectedHolding.call_number}
                </p>
              </div>
            ) : null}

            <FormField>
              <FormLabel>Borrow Date</FormLabel>
              <Input type="date" {...form.register("borrow_date")} />
              <FormMessage>{form.formState.errors.borrow_date?.message}</FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Due Date</FormLabel>
              <Input type="date" {...form.register("due_date")} />
              <FormMessage>{form.formState.errors.due_date?.message}</FormMessage>
            </FormField>

            <div className="md:col-span-2 grid gap-4 rounded-[var(--radius-md)] border border-border p-4">
              <div className="flex flex-wrap gap-2">
                {BORROW_DURATION_OPTIONS.map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant={durationUnit === option.unit && durationValue === option.value ? "default" : "outline"}
                    onClick={() => {
                      setDurationUnit(option.unit);
                      setDurationValue(option.value);
                      form.setValue(
                        "due_date",
                        addLoanDuration(form.getValues("borrow_date"), option.unit, option.value),
                        { shouldValidate: true }
                      );
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField>
                  <FormLabel>Duration Unit</FormLabel>
                  <Select value={durationUnit} onChange={(event) => setDurationUnit(event.target.value)}>
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                  </Select>
                </FormField>

                <FormField>
                  <FormLabel>Duration Value</FormLabel>
                  <Input
                    type="number"
                    min="1"
                    value={durationValue}
                    onChange={(event) => setDurationValue(Number(event.target.value || 1))}
                  />
                </FormField>
              </div>

              <p className="text-sm text-muted-foreground">
                Auto-calculated due date: {formatDate(form.watch("due_date"))}
              </p>
            </div>

            <FormField className="md:col-span-2">
              <FormLabel>Notes / Remarks</FormLabel>
              <Textarea {...form.register("remarks")} />
              <FormMessage>{form.formState.errors.remarks?.message}</FormMessage>
            </FormField>

            <div className="md:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate("/admin/borrow-transactions")}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Submitting..."
                  : (requestId ? "Confirm Borrowing" : "Submit Borrow Transaction")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
