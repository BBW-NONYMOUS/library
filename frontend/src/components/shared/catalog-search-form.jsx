import { useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function CatalogSearchForm({ categories = [], full = false, initialValues = {} }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    q: initialValues.q || "",
    title: initialValues.title || "",
    author: initialValues.author || "",
    subject: initialValues.subject || "",
    isbn: initialValues.isbn || "",
    call_number: initialValues.call_number || "",
    category_id: initialValues.category_id || "",
  });

  function updateField(name, value) {
    setValues((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    navigate(`/catalog/results?${params.toString()}`);
  }

  return (
    <Card className="border-white/60 bg-white/95 shadow-2xl shadow-slate-900/10">
      <CardContent className="pt-5">
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
              <Input
                className="pl-10"
                placeholder="Search title, author, subject, ISBN, or call number"
                value={values.q}
                onChange={(event) => updateField("q", event.target.value)}
              />
            </div>
            <Select value={values.category_id} onChange={(event) => updateField("category_id", event.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <Button type="submit">Search Catalog</Button>
          </div>

          {full ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Input placeholder="Title" value={values.title} onChange={(event) => updateField("title", event.target.value)} />
              <Input placeholder="Author" value={values.author} onChange={(event) => updateField("author", event.target.value)} />
              <Input placeholder="Subject" value={values.subject} onChange={(event) => updateField("subject", event.target.value)} />
              <Input placeholder="ISBN" value={values.isbn} onChange={(event) => updateField("isbn", event.target.value)} />
              <Input placeholder="Call Number" value={values.call_number} onChange={(event) => updateField("call_number", event.target.value)} />
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
