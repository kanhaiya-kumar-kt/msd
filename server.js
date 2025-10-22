import express from 'express';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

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

// Serve inline HTML UI at '/'
app.get('/', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Books API</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 2rem; }
    h1 { margin-top: 0; }
    form { display: flex; gap: .5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    input, button { padding: .5rem .75rem; font-size: 1rem; }
    input { min-width: 220px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: .5rem .75rem; }
    th { background: #f6f6f6; text-align: left; }
    .status { margin: .5rem 0; color: #0a7; }
    .error { color: #b00; }
  </style>
</head>
<body>
  <h1>Books</h1>

  <form id="bookForm">
    <input id="title" name="title" placeholder="Title" required />
    <input id="author" name="author" placeholder="Author" required />
    <button type="submit">Add Book</button>
  </form>
  <div id="status" class="status" aria-live="polite"></div>

  <table>
    <thead>
      <tr>
        <th style="width: 60px;">ID</th>
        <th>Title</th>
        <th>Author</th>
      </tr>
    </thead>
    <tbody id="booksBody"></tbody>
  </table>

  <script>
    const booksBody = document.getElementById('booksBody');
    const form = document.getElementById('bookForm');
    const statusEl = document.getElementById('status');

    async function loadBooks() {
      try {
        const res = await fetch('/api/books');
        const data = await res.json();
        booksBody.innerHTML = data.map(function(b) {
          return '<tr>' +
            '<td>' + b.id + '</td>' +
            '<td>' + b.title + '</td>' +
            '<td>' + b.author + '</td>' +
          '</tr>';
        }).join('');
      } catch (err) {
        statusEl.textContent = 'Failed to load books';
        statusEl.classList.add('error');
      }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('title').value.trim();
      const author = document.getElementById('author').value.trim();
      if (!title || !author) return;
      try {
        const res = await fetch('/api/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, author })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to add book');
        }
        const newBook = await res.json();
        statusEl.textContent = 'Added: ' + newBook.title + ' by ' + newBook.author;
        statusEl.classList.remove('error');
        form.reset();
        await loadBooks();
      } catch (err) {
        statusEl.textContent = err.message;
        statusEl.classList.add('error');
      }
    });

    loadBooks();
  </script>
</body>
</html>`);
});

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
