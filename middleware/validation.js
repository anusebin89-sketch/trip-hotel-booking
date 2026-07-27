const EMAIL_MAX_LENGTH = 100;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateResetEmail(req, res, next) {
  const { currentPassword, newEmail } = req.body || {};

  if (!currentPassword || typeof currentPassword !== 'string' || currentPassword.trim() === '') {
    const err = new Error('Current password is required.');
    err.status = 400;
    return next(err);
  }

  if (!newEmail || typeof newEmail !== 'string' || newEmail.trim() === '') {
    const err = new Error('New email is required.');
    err.status = 400;
    return next(err);
  }

  if (newEmail.length > EMAIL_MAX_LENGTH) {
    const err = new Error(`Email must be ${EMAIL_MAX_LENGTH} characters or fewer.`);
    err.status = 400;
    return next(err);
  }

  if (!EMAIL_REGEX.test(newEmail)) {
    const err = new Error('Invalid email format.');
    err.status = 400;
    return next(err);
  }

  // sanitize
  req.body.currentPassword = currentPassword;
  req.body.newEmail = newEmail.trim();

  next();
}

module.exports = { validateResetEmail };
