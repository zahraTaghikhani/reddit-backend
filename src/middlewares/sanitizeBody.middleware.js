module.exports = (req, res, next) => {
  for (const key in req.body) {
    const val = req.body[key];

    if (typeof val === 'string') {
      const trimmed = val.trim();

      if (trimmed === '') {
        delete req.body[key];
      } else {
        req.body[key] = trimmed;
      }
    }
  }

  next();
};
