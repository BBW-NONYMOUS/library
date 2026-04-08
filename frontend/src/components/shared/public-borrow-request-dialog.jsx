import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api-client";
import { BORROW_DURATION_OPTIONS } from "@/lib/borrow-transactions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  borrower_name: z.string().min(1, "Student name is required."),
  borrower_id_number: z.string().min(1, "Student ID number is required."),
  borrower_email: z.union([z.string().email("Enter a valid email address."), z.literal("")]),
  loan_duration_days: z.string().min(1, "Preferred loan duration is required."),
  remarks: z.string().optional().nullable(),
});

export function PublicBorrowRequestDialog({ open, onOpenChange, materialTitle, holdingId, onSuccess }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      borrower_name: "",
      borrower_id_number: "",
      borrower_email: "",
      loan_duration_days: "7",
      remarks: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        borrower_name: "",
        borrower_id_number: "",
        borrower_email: "",
        loan_duration_days: "7",
        remarks: "",
      });
    }
  }, [form, open]);

  const mutation = useMutation({
    mutationFn: async (values) =>
      api.post("/catalog/borrow-requests", {
        holding_id: holdingId,
        borrower_name: values.borrower_name,
        borrower_id_number: values.borrower_id_number,
        borrower_email: values.borrower_email || null,
        loan_duration_days: Number(values.loan_duration_days),
        remarks: values.remarks || null,
      }),
    onSuccess: () => {
      toast.success("Borrow request submitted.");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Borrow request failed.")),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Borrow Request</DialogTitle>
          <DialogDescription>
            Submit a borrowing request for {materialTitle}. Staff will review and process the request.
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField>
            <FormLabel>Student Name</FormLabel>
            <Input {...form.register("borrower_name")} />
            <FormMessage>{form.formState.errors.borrower_name?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Student ID Number</FormLabel>
            <Input {...form.register("borrower_id_number")} />
            <FormMessage>{form.formState.errors.borrower_id_number?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Email</FormLabel>
            <Input type="email" placeholder="Optional" {...form.register("borrower_email")} />
            <FormMessage>{form.formState.errors.borrower_email?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Preferred Loan Duration</FormLabel>
            <Select {...form.register("loan_duration_days")}>
              {BORROW_DURATION_OPTIONS.filter((option) => option.unit === "days").map((option) => (
                <option key={option.label} value={String(option.days)}>
                  {option.label}
                </option>
              ))}
            </Select>
            <FormMessage>{form.formState.errors.loan_duration_days?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Notes</FormLabel>
            <Textarea placeholder="Optional notes for staff review" {...form.register("remarks")} />
            <FormMessage>{form.formState.errors.remarks?.message}</FormMessage>
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Submitting..." : "Submit Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
