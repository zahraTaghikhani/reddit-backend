const { encodeCursor, decodeCursor } = require('./cursor.util');

async function cursorPaginate({
  model,
  filter = {},
  cursor,
  limit = 20,
  ordering,
  populate,
}) {
  validatePaginationConfig(ordering);

  const decodedCursor = cursor ? decodeCursor(cursor, ordering) : null;

  let query = { ...filter };

  if (decodedCursor) {
    const cursorCondition = buildCursorCondition({
      cursor: decodedCursor,
      fields: ordering.fields,
    });

    /*
     * Use $and instead of directly assigning $or.
     *
     * This allows the endpoint's base filter to contain
     * its own $or without being overwritten.
     */
    query = {
      $and: [query, cursorCondition],
    };
  }

  const sort = buildSort(ordering.fields);

  let mongooseQuery = model
    .find(query)
    .sort(sort)
    .limit(limit + 1);

  if (populate) {
    mongooseQuery = mongooseQuery.populate(populate);
  }

  const documents = await mongooseQuery.lean();

  const hasMore = documents.length > limit;

  /*
   * The extra document exists only to determine whether
   * another page exists.
   */
  const items = hasMore ? documents.slice(0, limit) : documents;

  let nextCursor = null;

  if (hasMore) {
    const lastItem = items[items.length - 1];

    const values = {};

    for (const field of ordering.fields) {
      values[field.name] = lastItem[field.name];
    }

    nextCursor = encodeCursor({
      ordering,
      values,
      id: lastItem._id,
    });
  }

  return {
    items,
    pagination: {
      nextCursor,
      hasMore,
    },
  };
}

function buildCursorCondition({ cursor, fields }) {
  const conditions = [];

  /*
   * Build lexicographical conditions.
   *
   * For:
   *
   * createdAt DESC + _id DESC
   *
   * this produces:
   *
   * createdAt < cursor.createdAt
   *
   * OR
   *
   * createdAt = cursor.createdAt
   * AND
   * _id < cursor.id
   *
   * For multiple fields, the same algorithm continues
   * lexicographically.
   */
  for (let i = 0; i < fields.length; i++) {
    const currentField = fields[i];

    const equalityConditions = {};

    for (let j = 0; j < i; j++) {
      const previousField = fields[j];

      equalityConditions[previousField.name] =
        cursor.values[previousField.name];
    }

    const operator = currentField.direction === -1 ? '$lt' : '$gt';

    conditions.push({
      ...equalityConditions,
      [currentField.name]: {
        [operator]: cursor.values[currentField.name],
      },
    });
  }

  /*
   * _id is the final deterministic tie-breaker.
   */
  const lastDirection = fields[fields.length - 1].direction;

  const idOperator = lastDirection === -1 ? '$lt' : '$gt';

  const idEqualityConditions = {};

  for (const field of fields) {
    idEqualityConditions[field.name] = cursor.values[field.name];
  }

  conditions.push({
    ...idEqualityConditions,
    _id: {
      [idOperator]: cursor.id,
    },
  });

  return {
    $or: conditions,
  };
}

function buildSort(fields) {
  const sort = {};

  for (const field of fields) {
    sort[field.name] = field.direction;
  }

  /*
   * _id is always the final deterministic tie-breaker.
   */
  sort._id = fields[fields.length - 1].direction;

  return sort;
}

function validatePaginationConfig(ordering) {
  if (!ordering?.key) {
    throw new Error('cursorPaginate requires a valid ordering.');
  }

  if (!Array.isArray(ordering.fields) || !ordering.fields.length) {
    throw new Error(
      `Ordering "${ordering.key}" must contain at least one field.`,
    );
  }

  for (const field of ordering.fields) {
    if (!field.name || ![-1, 1].includes(field.direction) || !field.type) {
      throw new Error(
        `Invalid cursor ordering configuration: "${ordering.key}".`,
      );
    }
  }
}

module.exports = cursorPaginate;
