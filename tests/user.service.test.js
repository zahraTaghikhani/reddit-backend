const User = require('../src/models/user.schema');
const bcrypt = require('bcryptjs');
const { createUser, getUserById } = require('../src/services/user.service');

jest.mock('../src/models/user.schema');
jest.mock('bcryptjs');

describe('createUser', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // 1. Successful user creation
  it('should create a user successfully', async () => {
    const input = {
      username: 'testuser',
      password: 'password123',
      role: 'user',
    };

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockResolvedValue('fake_salt');
    bcrypt.hash.mockResolvedValue('hashedPassword');

    const createdUserFromDb = {
      id: '123',
      username: input.username,
      passwordHash: 'hashedPassword',
      role: 'user',
      createdAt: new Date(),
    };
    User.create.mockResolvedValue(createdUserFromDb);

    const result = await createUser(input);

    expect(User.findOne).toHaveBeenCalledWith({ username: input.username });
    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);
    expect(bcrypt.hash).toHaveBeenCalledWith(input.password, 'fake_salt');
    expect(User.create).toHaveBeenCalledWith({
      username: input.username,
      passwordHash: 'hashedPassword',
      role: 'user',
    });

    expect(result.username).toBe('testuser');
  });

  // 2. Username already exists
  it('should throw error if username already exists', async () => {
    User.findOne.mockResolvedValue({ id: 'existingUser' });

    await expect(
      createUser({
        username: 'test',
        password: '123456',
      }),
    ).rejects.toThrow('Username already taken');

    expect(User.create).not.toHaveBeenCalled();
  });
});

describe('getUserById', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // 1. User found
  it('should return user if found', async () => {
    const mockUser = {
      _id: '123',
      username: 'testuser',
      role: 'user',
      createdAt: new Date(),
    };

    User.findById.mockResolvedValue(mockUser);

    const result = await getUserById('123');

    const expected = {
      id: '123',
      username: 'testuser',
      role: 'user',
      createdAt: mockUser.createdAt,
    };

    expect(User.findById).toHaveBeenCalledWith('123');
    expect(result).toEqual(expected);
  });

  // 2. User not found
  it('should throw error if user not found', async () => {
    User.findById.mockResolvedValue(null);

    await expect(getUserById('unknownId')).rejects.toThrow('User not found');
  });
});
