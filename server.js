import express from 'express';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static('public'));

let books = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin' }
];
let nextId = books.length + 1;

// Helper functions
function getBooks() {
  return books;
}

function getBookById(id) {
  return books.find(b => b.id === id) || null;
}

function addBook({ title, author }) {
  const book = { id: nextId++, title, author };
  books.push(book);
  return book;
}

// Root path '/' will serve public/index.html via static middleware

app.get('/api/books', (req, res) => {
  res.json(getBooks());
});

app.get('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = getBookById(id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

app.post('/api/books', (req, res) => {
  const { title, author } = req.body || {};
  if (!title || !author) {
    return res.status(400).json({ error: 'title and author are required' });
  }
  const book = addBook({ title, author });
  res.status(201).json(book);
});

app.listen(PORT, () => {
  console.log(`Books API listening on http://localhost:${PORT}`);
});
