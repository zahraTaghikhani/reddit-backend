const slugify = require('slugify');
const crypto = require('crypto');

function generateSlug(title) {
  const baseSlug = slugify(title, {
    lower: true,
    strict: true,
    trim: true,
  });

  const randomSuffix = crypto.randomBytes(3).toString('hex');

  return `${baseSlug}-${randomSuffix}`;
}

module.exports = {
  generateSlug,
};
