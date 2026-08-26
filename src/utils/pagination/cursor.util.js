const AppError = require('../../errors/AppError');
const ERROR_CODES = require('../../errors/errorCodes');

const {
  cursorSchemas,
} = require('../../shared/validation/pagination.validation');

function encodeCursor({ ordering, values, id }) {
  const schema = cursorSchemas[ordering.key];

  if (!schema) {
    throw new Error(
      `No cursor schema registered for ordering "${ordering.key}".`,
    );
  }

  const payload = {
    v: 1,
    sort: ordering.key,
    values,
    id: id.toString(),
  };

  const result = schema.safeParse(payload);

  if (!result.success) {
    // The server generated this cursor.
    // Failure here indicates a programming/configuration error.
    throw new Error('Failed to create cursor.');
  }

  return Buffer.from(JSON.stringify(result.data)).toString('base64url');
}

function decodeCursor(cursor, ordering) {
  let decoded;

  try {
    decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    throwInvalidCursor();
  }

  const schema = cursorSchemas[decoded?.sort];

  if (!schema) {
    throwInvalidCursor();
  }

  const result = schema.safeParse(decoded);

  if (!result.success) {
    throwInvalidCursor(result.error.issues);
  }

  // A cursor generated for another ordering cannot
  // be reused with the current request.
  if (result.data.sort !== ordering.key) {
    throwInvalidCursorMessage('Cursor does not match the requested ordering.');
  }

  return result.data;
}

function throwInvalidCursor(issues = null) {
  const details = issues
    ? issues.map((issue) => ({
        path: `cursor.${issue.path.join('.')}`,
        message: issue.message,
      }))
    : [
        {
          path: 'cursor',
          message: 'Invalid cursor.',
        },
      ];

  throw new AppError(ERROR_CODES.VALIDATION_FAILED, null, details);
}

function throwInvalidCursorMessage(message) {
  throw new AppError(ERROR_CODES.VALIDATION_FAILED, null, [
    {
      path: 'cursor',
      message,
    },
  ]);
}

module.exports = {
  encodeCursor,
  decodeCursor,
};
