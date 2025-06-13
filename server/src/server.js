const express = require('express');
const app = express();
const port = 3000;

const connectDB = require('./config/connectDB');
const route = require('./routes/index.routes');
const path = require('path');

const cors = require('cors');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');

const axios = require('axios');

connectDB();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(cookieParser());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../src')));

route(app);

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Lỗi server',
    });
});

async function example1() {}

example1();

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
