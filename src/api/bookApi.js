import client, { unwrap, unwrapPage } from "./client";

export const bookApi = {
  getBooks: async (params) => unwrapPage(await client.get("/books", { params })),
  createBook: async (payload) => unwrap(await client.post("/books", payload)),
  updateBook: async (id, payload) => unwrap(await client.patch(`/books/${id}`, payload)),
  deleteBook: async (id) => unwrap(await client.delete(`/books/${id}`)),
  uploadCover: async (id, file) => {
    const formData = new FormData();
    formData.append("file", file);

    return unwrap(
      await client.post(`/books/${id}/cover`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
  },
};
