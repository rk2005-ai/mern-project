export function buildPagination({ page, size }) {
  return {
    page,
    size,
    skip: page * size,
    take: size,
  };
}
