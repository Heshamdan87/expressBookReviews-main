
const express = require('express');
const books = require('./booksdb.js');
const isValid = require('./auth_users.js').isValid;
const users = require('./auth_users.js').users;
const public_users = express.Router();

// Get all books by title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  const results = Object.entries(books)
    .filter(([isbn, book]) => book.title.toLowerCase().includes(title))
    .map(([isbn, book]) => ({ ...book, isbn }));
  res.json(results);
});

// Get all books by author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.toLowerCase();
  const results = Object.entries(books)
    .filter(([isbn, book]) => book.author.toLowerCase() === author)
    .map(([isbn, book]) => ({ ...book, isbn }));
  res.json(results);
});


// Book registration and public endpoints

// Registration endpoint
public_users.post('/register', function (req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: 'Username already exists' });
  }
  users.push({ username, password });
  res.status(201).json({ message: 'Registration successful' });
});

// Get the book list available in the shop (for /books)
// Get the book list available in the shop (for /books)
public_users.get('/books', function (_, res) {
  res.json(books);
});
// Get book details based on ISBN (for /books/:isbn)
public_users.get('/books/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    res.json(book);
  } else {
    res.status(404).json({ message: "Book not found" });
  }
});

// Get book reviews based on ISBN (for /books/:isbn/review)
public_users.get('/books/:isbn/review', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    res.json(book.reviews);
  } else {
    res.status(404).json({ message: "Book not found" });
  }
});
public_users.post('/login', function (req, res) {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    // For demo, just return a dummy token
    res.json({ token: "demo-token" });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});
module.exports.general = public_users;
