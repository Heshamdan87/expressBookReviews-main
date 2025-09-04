
const express = require('express');
const session = require('express-session');
const path = require('path');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use("/customer", session({secret: "fingerprint_customer", resave: true, saveUninitialized: true}));

const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret_key';

app.use("/customer/auth/*", function (req, res, next) {
	const authHeader = req.headers['authorization'];
	if (!authHeader) {
		return res.status(401).json({ message: 'Missing Authorization header' });
	}
	const token = authHeader.split(' ')[1];
	if (!token) {
		return res.status(401).json({ message: 'Missing token' });
	}
	jwt.verify(token, JWT_SECRET, (err, user) => {
		if (err) {
			return res.status(403).json({ message: 'Invalid or expired token' });
		}
		req.user = user;
		next();
	});
});

const PORT = 5000;
app.use("/customer", customer_routes);
app.use("/", genl_routes);
app.listen(PORT, () => console.log("Server is running"));
