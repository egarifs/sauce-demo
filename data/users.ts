// Kredensial dibaca dari .env (tidak di-hardcode).
export const standardUser = {
  username: process.env.SAUCE_USERNAME ?? '',
  password: process.env.SAUCE_PASSWORD ?? '',
};
export const lockedOutUser = { username: 'locked_out_user', password: standardUser.password };

export const customer = { firstName: 'Ega', lastName: 'Firdaus', postalCode: '12345' };

export const errors = {
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  invalid: 'Epic sadface: Username and password do not match any user in this service',
  locked: 'Epic sadface: Sorry, this user has been locked out.',
  firstName: 'Error: First Name is required',
  lastName: 'Error: Last Name is required',
  postalCode: 'Error: Postal Code is required',
};

export const products = {
  backpack: { slug: 'sauce-labs-backpack', name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { slug: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light', price: 9.99 },
};
