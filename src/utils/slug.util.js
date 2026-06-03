const slugify = require('slugify');

function generatePostSlug(title) {
  return slugify(title, {
    lower: true,
    strict: true,
    trim: true,
  });
}

module.exports = {
  generatePostSlug,
};
