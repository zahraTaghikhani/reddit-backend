const Community = require('./community.model');

function normalizeName(name) {
  return name.trim().toLowerCase();
}

// Active communities only

function findActiveCommunityByName(name) {
  return Community.findOne({
    nameKey: normalizeName(name),
    status: 'active',
  });
}

function findActiveCommunityById(id) {
  return Community.findOne({
    _id: id,
    status: 'active',
  });
}

// All communities (active + archived)

function findCommunityByName(name) {
  return Community.findOne({
    nameKey: normalizeName(name),
  });
}

function findCommunityById(id) {
  return Community.findOne({
    _id: id,
  });
}

module.exports = {
  findActiveCommunityByName,
  findActiveCommunityById,
  findCommunityByName,
  findCommunityById,
  normalizeName,
};
