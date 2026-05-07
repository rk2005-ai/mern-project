export function sendData(res, data, meta) {
  const body = {
    success: true,
    data,
  };

  if (meta) {
    body.meta = meta;
  }

  return res.json(body);
}

export function sendCreated(res, data) {
  return res.status(201).json({
    success: true,
    data,
  });
}

export function buildPageMeta({ page, size, totalItems }) {
  return {
    page,
    size,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / size)),
  };
}
