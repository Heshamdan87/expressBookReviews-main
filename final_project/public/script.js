// Search books by title
document.getElementById('titleForm').onsubmit = function(e) {
    e.preventDefault();
    const title = document.getElementById('titleInput').value;
    fetch(`/title/${encodeURIComponent(title)}`)
        .then(res => res.json())
        .then(data => {
            const titleResults = document.getElementById('titleResults');
            titleResults.innerHTML = '';
            if (Array.isArray(data) && data.length > 0) {
                data.forEach(book => {
                    const li = document.createElement('li');
                    li.innerHTML = `<b>${book.title}</b> <br><i>by ${book.author}</i><br><b>ISBN:</b> ${book.isbn}`;
                    titleResults.appendChild(li);
                });
            } else {
                titleResults.innerHTML = '<li>No books found for this title.</li>';
            }
        });
};
// Search books by author
document.getElementById('authorForm').onsubmit = function(e) {
    e.preventDefault();
    const author = document.getElementById('authorInput').value;
    fetch(`/author/${encodeURIComponent(author)}`)
        .then(res => res.json())
        .then(data => {
            const authorResults = document.getElementById('authorResults');
            authorResults.innerHTML = '';
            if (Array.isArray(data) && data.length > 0) {
                data.forEach(book => {
                    const li = document.createElement('li');
                    li.innerHTML = `<b>${book.title}</b> <br><i>by ${book.author}</i><br><b>ISBN:</b> ${book.isbn}`;
                    authorResults.appendChild(li);
                });
            } else {
                authorResults.innerHTML = '<li>No books found for this author.</li>';
            }
        });
};
// Registration logic
document.getElementById('registerForm').onsubmit = function(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json().then(data => ({ status: res.status, body: data })))
    .then(({ status, body }) => {
        document.getElementById('registerError').textContent = '';
        document.getElementById('registerSuccess').textContent = '';
        if (status === 201) {
            document.getElementById('registerSuccess').textContent = 'Registration successful! You can now log in.';
            document.getElementById('regUsername').value = '';
            document.getElementById('regPassword').value = '';
        } else {
            document.getElementById('registerError').textContent = body.message || 'Registration failed.';
        }
    });
};
let token = '';

// Fetch and display books
function loadBooks() {
    fetch('/books')
        .then(res => res.json())
        .then(data => {
            const bookList = document.getElementById('bookList');
            bookList.innerHTML = '';
            Object.keys(data).forEach(isbn => {
                const book = data[isbn];
                const reviewCount = book.reviews ? Object.keys(book.reviews).length : 0;
                const li = document.createElement('li');
                li.innerHTML = `<b>${book.title}</b> <br><i>by ${book.author}</i><br><b>ISBN:</b> ${isbn}<br>Reviews: ${reviewCount}`;
                li.style.padding = '1em';
                li.style.borderBottom = '1px solid #eee';
                li.style.cursor = 'pointer';
                li.onclick = () => showReviews(isbn);
                bookList.appendChild(li);
            });
        });
}

// Show reviews for a book
function showReviews(isbn) {
    document.getElementById('reviews').style.display = 'block';
    fetch(`/books/${isbn}`)
        .then(res => res.json())
        .then(data => {
            const reviewContent = document.getElementById('reviewContent');
            reviewContent.innerHTML = `<strong>${data.title}</strong><br><b>ISBN:</b> ${isbn}<br><b>Author:</b> ${data.author}<br>Reviews:<br>`;
            if (data.reviews && Object.keys(data.reviews).length > 0) {
                Object.entries(data.reviews).forEach(([user, review]) => {
                    reviewContent.innerHTML += `<div><b>${user}:</b> ${review}</div>`;
                });
            } else {
                reviewContent.innerHTML += '<div>No reviews yet.</div>';
            }
            // Show review form if logged in
            document.getElementById('reviewForm').style.display = token ? 'block' : 'none';
            document.getElementById('reviewForm').onsubmit = function(e) {
                e.preventDefault();
                const reviewText = document.getElementById('reviewText').value;
                fetch(`/auth/review/${isbn}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ review: reviewText })
                })
                .then(res => res.json())
                .then(() => showReviews(isbn));
            };
        });
}

// Login logic
function showLogin() {
    document.getElementById('loginSection').style.display = 'block';
}
document.getElementById('loginBtn').onclick = showLogin;
document.getElementById('logoutBtn').onclick = function() {
    token = '';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('loginBtn').style.display = 'inline';
    document.getElementById('reviewForm').style.display = 'none';
};
document.getElementById('loginForm').onsubmit = function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.token) {
            token = data.token;
            localStorage.setItem('jwtToken', token);
            document.getElementById('loginSection').style.display = 'none';
            document.getElementById('logoutBtn').style.display = 'inline';
            document.getElementById('loginBtn').style.display = 'none';
        } else {
            document.getElementById('loginError').textContent = 'Login failed.';
        }
    });
};

// On page load, restore token from localStorage
window.onload = function() {
    const savedToken = localStorage.getItem('jwtToken');
    if (savedToken) {
        token = savedToken;
        document.getElementById('logoutBtn').style.display = 'inline';
        document.getElementById('loginBtn').style.display = 'none';
    }
    loadBooks();
};
// Initial load
loadBooks();
