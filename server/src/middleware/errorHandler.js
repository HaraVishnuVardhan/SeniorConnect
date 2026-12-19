export const notFound = (req, res) =>
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

export const errorHandler = (error, req, res, next) => {
  console.error(error);
  if (error?.name === 'ZodError') {
    return res.status(400).json({
      message: 'Please check the fields and try again.',
      fields: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    });
  }
  if (error?.name === 'CastError') return res.status(400).json({ message: 'Invalid record identifier.' });
  if (error?.code === 11000) return res.status(409).json({ message: 'That value is already in use.' });
  if (error?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'The file is larger than the allowed limit.' });
  const status = error.statusCode || error.status || 500;
  return res.status(status).json({ message: error.message || 'Something went wrong.' });
};
