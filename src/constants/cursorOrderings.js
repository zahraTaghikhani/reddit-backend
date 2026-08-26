const cursorOrderings = {
  createdAtDesc: {
    key: 'createdAtDesc',

    fields: [
      {
        name: 'createdAt',
        direction: -1,
        type: 'date',
      },
    ],
  },

  createdAtAsc: {
    key: 'createdAtAsc',

    fields: [
      {
        name: 'createdAt',
        direction: 1,
        type: 'date',
      },
    ],
  },

  joinedAtDesc: {
    key: 'joinedAtDesc',

    fields: [
      {
        name: 'joinedAt',
        direction: -1,
        type: 'date',
      },
    ],
  },

  followedAtDesc: {
    key: 'followedAtDesc',

    fields: [
      {
        name: 'followedAt',
        direction: -1,
        type: 'date',
      },
    ],
  },

  lastActivityAtDesc: {
    key: 'lastActivityAtDesc',

    fields: [
      {
        name: 'lastActivityAt',
        direction: -1,
        type: 'date',
      },
    ],
  },
};

module.exports = cursorOrderings;
