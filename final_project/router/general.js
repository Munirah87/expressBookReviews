const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');
const { isValid, users } = require('./auth_users.js');

const public_users = express.Router();

// Register a new user
public_users.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: 'Username already exists.' });
  }
  users.push({ username, password });
  return res.status(201).json({ message: 'User successfully registered. You can now log in.' });
});

// Get all books
public_users.get('/', (req, res) => res.status(200).json(books));

// Get book by ISBN
public_users.get('/isbn/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book
    ? res.status(200).json(book)
    : res.status(404).json({ message: 'Book not found.' });
});

// Get books by author (case-insensitive)
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  const matches = Object.values(books).filter(book =>
    book.author.toLowerCase().includes(author)
  );
  return matches.length
    ? res.status(200).json(matches)
    : res.status(404).json({ message: 'No books found for this author.' });
});

// Get books by title (case-insensitive)
public_users.get('/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();
  const matches = Object.values(books).filter(book =>
    book.title.toLowerCase().includes(title)
  );
  return matches.length
    ? res.status(200).json(matches)
    : res.status(404).json({ message: 'No books found with this title.' });
});

// Get reviews for a book
public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book
    ? res.status(200).json(book.reviews)
    : res.status(404).json({ message: 'Book not found.' });
});

// Axios-based async retrieval helpers for the public API
const API_BASE = process.env.API_BASE || 'http://localhost:5000';

async function getBooksWithAxios() {
  const response = await axios.get(API_BASE + '/');
  return response.data;
}

async function getBookByISBN(isbn) {
  const response = await axios.get(API_BASE + '/isbn/' + encodeURIComponent(isbn));
  return response.data;
}

async function getBooksByAuthor(author) {
  const response = await axios.get(API_BASE + '/author/' + encodeURIComponent(author));
  return response.data;
}

async function getBooksByTitle(title) {
  const response = await axios.get(API_BASE + '/title/' + encodeURIComponent(title));
  return response.data;
}

module.exports.general = public_users;
module.exports.getBooksWithAxios = getBooksWithAxios;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
