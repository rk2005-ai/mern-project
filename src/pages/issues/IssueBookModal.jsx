import { useEffect, useState } from "react";
import Modal from "../../components/common/Modal";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

function defaultDueDate() {
  const value = new Date();
  value.setDate(value.getDate() + 14);
  return value.toISOString().split("T")[0];
}

export default function IssueBookModal({ open, users, books, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState({
    userId: "",
    bookId: "",
    dueDate: defaultDueDate(),
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      userId: users[0]?.id || "",
      bookId: books[0]?.id || "",
      dueDate: defaultDueDate(),
    });
  }, [books, open, users]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({
      userId: Number(form.userId),
      bookId: Number(form.bookId),
      dueDate: form.dueDate,
    });
  }

  return (
    <Modal
      open={open}
      title="Issue a book"
      subtitle="Assign a book to a library user and lock its due date in the system."
      onClose={onClose}
    >
      {!users.length || !books.length ? (
        <div className="rounded-2xl bg-orange-50 px-4 py-4 text-sm text-orange-700">
          You need at least one active user and one available book before issuing a new loan.
        </div>
      ) : null}

      <form className="grid gap-5" onSubmit={handleSubmit}>
        <Select
          label="Library member"
          value={form.userId}
          onChange={(event) => setForm((current) => ({ ...current, userId: event.target.value }))}
          required
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName} ({user.email})
            </option>
          ))}
        </Select>

        <Select
          label="Book"
          value={form.bookId}
          onChange={(event) => setForm((current) => ({ ...current, bookId: event.target.value }))}
          required
        >
          {books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title} ({book.availableCopies} available)
            </option>
          ))}
        </Select>

        <Input
          label="Due date"
          type="date"
          value={form.dueDate}
          onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
          required
        />

        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary" disabled={submitting || !users.length || !books.length}>
            {submitting ? "Issuing..." : "Issue book"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
