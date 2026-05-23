const { z } = require('zod');

const {
  usernameRules,
  passwordRules,
} = require('../../shared/validation/common.validation');

const roleRules = z
  .string({
    required_error: 'Role is required',
    invalid_type_error: 'Role must be a string',
  })
  .trim()
  .min(1, 'Role cannot be empty')
  .refine((value) => ['user', 'admin'].includes(value), {
    message: 'Role must be either user or admin',
  })
  .optional();

const createUserSchema = z
  .object({
    username: usernameRules,
    password: passwordRules('Password'),
    role: roleRules,
  })
  .strict();

module.exports = {
  createUserSchema,
};
