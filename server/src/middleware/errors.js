import mongoose from 'mongoose';

// An error that is safe to show to the student.
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const isDuplicateKey = (error) => error?.code === 11000;

export function apiNotFound(req, res) {
  res.status(404).json({ error: { code: 'not_found', message: 'This address does not exist.' } });
}

// Express knows this is the error handler because it takes four arguments.
export function handleErrors(error, req, res, next) {
  if (res.headersSent) return next(error);

  const send = (status, code, message) => res.status(status).json({ error: { code, message } });

  if (error instanceof ApiError) return send(error.status, error.code, error.message);
  if (error.type === 'entity.too.large') return send(413, 'too_large', 'This request is too large.');
  if (error.status === 404) return apiNotFound(req, res);
  if (error.status === 400) return send(400, 'bad_request', 'This request is not written correctly.');

  console.error(error);
  if (isDatabaseDown(error)) {
    return send(503, 'database_down', 'We cannot reach the database right now. Please try again soon.');
  }
  return send(500, 'server_error', 'Something went wrong on our side. Please try again.');
}

function isDatabaseDown(error) {
  return (
    error instanceof mongoose.mongo.MongoServerSelectionError ||
    error instanceof mongoose.mongo.MongoNetworkError ||
    error instanceof mongoose.Error.MongooseServerSelectionError
  );
}
