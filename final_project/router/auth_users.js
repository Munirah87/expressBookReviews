const express = require('express');
const jwt = require('jsonwebtoken');
const books = require('./booksdb.js');

const regd_users = express.Router();
const users = [];

const isValid = (username) =>
  users.some(user => user.username === username);

const authenticatedUser = (username, password) =>
  users.some(user => user.username === username && user.password === password);

// Login: create a JWT and store it in the session
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || !authenticatedUser(username, password)) {
    return res.status(401).json({ message: 'Invalid username or password.' });
  }

  const accessToken = jwt.sign(
    { username },
    process.env.JWT_SECRET || 'accessSecret',
    { expiresIn: '1h' }
  );
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: 'User successfully logged in.', accessToken });
});

// Add or update a review for a book (authenticated route)
regd_users.put('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found.' });

  const username = req.session.authorization.username;
  const { review } = req.body || {};
  if (!review || !String(review).trim()) {
    return res.status(400).json({ message: 'Review is required.' });
  }

  book.reviews[username] = String(review).trim();
  return res.status(200).json({ message: 'Review successfully added/updated.', reviews: book.reviews });
});

// Delete the logged-in user's review
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: 'Book not found.' });

  const username = req.session.authorization.username;
  if (!Object.prototype.hasOwnProperty.call(book.reviews, username)) {
    return res.status(404).json({ message: 'Review not found for this user.' });
  }

  delete book.reviews[username];
  return res.status(200).json({ message: 'Review successfully deleted.', reviews: book.reviews });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
