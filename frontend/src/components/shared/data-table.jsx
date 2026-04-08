import { isValidElement } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

function stringifyObjectValue(value) {
  if (!value || typeof value !== "object") {
    return value;
  }

  if ("full_name" in value && value.full_name) {
    return value.full_name;
  }

  if ("name" in value && value.name) {
    return value.name;
  }

  if ("title" in value && value.title) {
    return value.title;
  }

  if ("description" in value && value.description) {
    return value.description;
  }

  return JSON.stringify(value);
}

function renderCellValue(value) {
  if (value == null || value === "") {
    return "-";
  }

  if (isValidElement(value) || typeof value === "string" || typeof value === "number") {
    return value;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.map((item) => stringifyObjectValue(item)).filter(Boolean).join(", ") || "-";
  }

  if (typeof value === "object") {
    return stringifyObjectValue(value);
  }

  return String(value);
}

export function DataTable({ columns, rows, loading, emptyMessage = "No records found." }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.key}>{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 6 }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {columns.map((column) => (
                  <TableCell key={`${column.key}-${rowIndex}`}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          : null}

        {!loading && rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length} className="py-10 text-center text-muted-foreground">
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : null}

        {!loading
          ? rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell key={`${row.id}-${column.key}`}>
                    {column.render ? column.render(row) : renderCellValue(row[column.key])}
                  </TableCell>
                ))}
              </TableRow>
            ))
          : null}
      </TableBody>
    </Table>
  );
}
