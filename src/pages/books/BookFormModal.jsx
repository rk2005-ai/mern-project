import { useEffect, useState } from "react";
import Modal from "../../components/common/Modal";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";

const initialForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  description: "",
  totalCopies: 1,
};

export default function BookFormModal({ open, book, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(initialForm);
  const [coverFile, setCoverFile] = useState(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm(
      book
        ? {
            title: book.title,
            author: book.author,
            category: book.category,
            isbn: book.isbn,
            description: book.description || "",
            totalCopies: book.totalCopies,
          }
        : initialForm,
    );
    setCoverFile(null);
  }, [book, open]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(
      {
        ...form,
        totalCopies: Number(form.totalCopies),
      },
      coverFile,
    );
  }

  return (
    <Modal
      open={open}
      title={book ? "Update book" : "Add new book"}
      subtitle="Capture the metadata first, then optionally attach a cover image in the same flow."
      onClose={onClose}
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
        <Input
          label="Title"
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          required
        />
        <Input
          label="Author"
          value={form.author}
          onChange={(event) => setForm((current) => ({ ...current, author: event.target.value }))}
          required
        />
        <Input
          label="Category"
          value={form.category}
          onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
          required
        />
        <Input
          label="ISBN"
          value={form.isbn}
          onChange={(event) => setForm((current) => ({ ...current, isbn: event.target.value }))}
          required
        />
        <Input
          label="Total copies"
          type="number"
          min="1"
          value={form.totalCopies}
          onChange={(event) => setForm((current) => ({ ...current, totalCopies: event.target.value }))}
          required
        />
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">Cover image</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => setCoverFile(event.target.files?.[0] || null)}
            className="block w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500"
          />
        </label>
        <div className="md:col-span-2">
          <Textarea
            label="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
        </div>

        <div className="md:col-span-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary" disabled={submitting}>
            {submitting ? "Saving..." : book ? "Update book" : "Create book"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
