require('dotenv').config();
const express = require('express');
const chatController = require('./controllers/chatController');

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.use(express.json({ limit: '10mb' }));

// Routes
app.get('/', chatController.renderChat);
app.post('/stream', chatController.handleStream);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\nStream running: http://localhost:${PORT}`);
});