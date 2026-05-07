import { calculateFine, isIssueOverdue } from "./fines.js";

export function serializeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    active: user.active,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function serializeBook(book) {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    isbn: book.isbn,
    description: book.description,
    totalCopies: book.totalCopies,
    availableCopies: book.availableCopies,
    coverImageUrl: book.coverImagePath,
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
  };
}

export function serializeIssue(issue) {
  const active = !issue.returnedAt;
  const overdue = isIssueOverdue(issue);

  return {
    id: issue.id,
    issueDate: issue.issueDate,
    dueDate: issue.dueDate,
    returnedAt: issue.returnedAt,
    fineAmount: active ? calculateFine(issue.dueDate) : issue.fineAmount,
    active,
    overdue,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    user: issue.user
      ? {
          id: issue.user.id,
          fullName: issue.user.fullName,
          email: issue.user.email,
        }
      : null,
    book: issue.book
      ? {
          id: issue.book.id,
          title: issue.book.title,
          author: issue.book.author,
        }
      : null,
  };
}
