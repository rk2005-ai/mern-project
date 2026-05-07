import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { bookApi } from "../../api/bookApi";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { buildAssetUrl, formatDate } from "../../utils/format";
import BookFormModal from "./BookFormModal";

const initialFilters = {
  title: "",
  author: "",
  category: "",
};

export default function BooksPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [booksPage, setBooksPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    loadBooks();
  }, [page]);

  async function loadBooks(currentFilters = filters, nextPage = page) {
    setLoading(true);
    try {
      const response = await bookApi.getBooks({
        ...currentFilters,
        page: nextPage,
        size: 8,
        sortBy: "createdAt",
        sortDirection: "desc",
      });
      setBooksPage(response);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event) {
    event.preventDefault();
    setPage(0);
    await loadBooks(filters, 0);
  }

  async function handleBookSubmit(payload, coverFile) {
    setSubmitting(true);
    try {
      const book = editingBook
        ? await bookApi.updateBook(editingBook.id, payload)
        : await bookApi.createBook(payload);

      if (coverFile) {
        await bookApi.uploadCover(book.id, coverFile);
      }

      setModalOpen(false);
      setEditingBook(null);
      await loadBooks();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(book) {
    const confirmed = window.confirm(`Delete "${book.title}" from the catalog?`);
    if (!confirmed) {
      return;
    }

    await bookApi.deleteBook(book.id);
    await loadBooks(filters, page);
  }

  const books = booksPage?.content || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Books"
        description="Search your collection by title, author, or category. Admins can create, update, delete, and attach cover images from this workspace."
        actions={
          isAdmin ? (
            <Button
              variant="secondary"
              className="gap-2"
              onClick={() => {
                setEditingBook(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} />
              Add book
            </Button>
          ) : null
        }
      />

      <form className="glass-panel grid gap-4 rounded-[2rem] p-5 md:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={handleSearch}>
        <Input
          label="Title"
          placeholder="Search by title"
          value={filters.title}
          onChange={(event) => setFilters((current) => ({ ...current, title: event.target.value }))}
        />
        <Input
          label="Author"
          placeholder="Search by author"
          value={filters.author}
          onChange={(event) => setFilters((current) => ({ ...current, author: event.target.value }))}
        />
        <Input
          label="Category"
          placeholder="Search by category"
          value={filters.category}
          onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
        />
        <div className="flex items-end">
          <Button type="submit" className="w-full gap-2">
            <Search size={16} />
            Search
          </Button>
        </div>
      </form>

      <div className="glass-panel overflow-hidden rounded-[2rem]">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <p className="display-font text-2xl font-semibold text-slate-950">
            {booksPage?.totalElements || 0} cataloged items
          </p>
          <p className="mt-1 text-sm text-slate-500">Modern inventory view with stock visibility and cover previews.</p>
        </div>

        {loading ? (
          <div className="p-6">
            <Loader label="Loading books..." />
          </div>
        ) : books.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No books found"
              description="Try different filters or add your first book to start building the catalog."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200/70">
                <thead className="bg-slate-50/80 text-left text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Book</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Availability</th>
                    <th className="px-5 py-4">Added</th>
                    {isAdmin ? <th className="px-5 py-4 text-right">Actions</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 bg-white/85">
                  {books.map((book) => (
                    <tr key={book.id} className="align-top">
                      <td className="px-5 py-5">
                        <div className="flex gap-4">
                          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                            {book.coverImageUrl ? (
                              <img
                                src={buildAssetUrl(book.coverImageUrl)}
                                alt={book.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#ccfbf1,#fef3c7)] text-xs font-bold uppercase tracking-[0.2em] text-slate-600">
                                Cover
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-950">{book.title}</p>
                            <p className="mt-1 text-sm text-slate-500">{book.author}</p>
                            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-slate-400">{book.isbn}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-5 text-sm text-slate-600">{book.category}</td>
                      <td className="px-5 py-5">
                        <div className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                          {book.availableCopies}/{book.totalCopies} available
                        </div>
                      </td>
                      <td className="px-5 py-5 text-sm text-slate-500">{formatDate(book.createdAt)}</td>
                      {isAdmin ? (
                        <td className="px-5 py-5">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              className="gap-2"
                              onClick={() => {
                                setEditingBook(book);
                                setModalOpen(true);
                              }}
                            >
                              <Pencil size={16} />
                              Edit
                            </Button>
                            <Button variant="danger" className="gap-2" onClick={() => handleDelete(book)}>
                              <Trash2 size={16} />
                              Delete
                            </Button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={booksPage.page}
              totalPages={booksPage.totalPages}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </>
        )}
      </div>

      <BookFormModal
        open={modalOpen}
        book={editingBook}
        onClose={() => {
          setModalOpen(false);
          setEditingBook(null);
        }}
        onSubmit={handleBookSubmit}
        submitting={submitting}
      />
    </div>
  );
}
