const express = require('express');
let books = require("./booksdb.js");
const registeredUsersRouter = express.Router();

let users = [];

const isValid = (username) => { //returns boolean
  // Check if username exists in users array
  return users.some(user => user.username === username);
};

const authenticatedUser = (username, password) => { //returns boolean
  // Check if username and password match any user in users array
  return users.some(user => user.username === username && user.password === password);
};

// Registered users can login
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret_key';
registeredUsersRouter.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }
  if (authenticatedUser(username, password)) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    return res.status(200).json({ message: "Login successful", token });
  } else {
    return res.status(401).json({ message: "Invalid credentials" });
  }
});

// Add a book review
registeredUsersRouter.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const { review, username } = req.body;
  if (!username || !review) {
    return res.status(400).json({ message: "Username and review required" });
  }
  if (books[isbn]) {
    books[isbn].reviews[username] = review;
    res.json({ message: "Review added" });
  } else {
    res.status(404).json({ message: "Book not found" });
  }
});

module.exports.authenticated = registeredUsersRouter;
module.exports.isValid = isValid;
module.exports.users = users;
