let books = [
  { id: "1", title: "Clean Code", author: "Robert C. Martin" },
  { id: "2", title: "The Pragmatic Programmer", author: "Andrew Hunt" },
];

class BookService {
  static getAll() {
    return books;
  }

  static getById(id) {
    return books.find((b) => b.id === id);
  }

  static create(data) {
    const newBook = {
      id: (books.length + 1).toString(),
      title: data.title,
      author: data.author,
    };
    books.push(newBook);
    return newBook;
  }

  static update(id, data) {
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) return null;

    books[index] = { ...books[index], ...data };
    return books[index];
  }

  static delete(id) {
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) return false;

    books.splice(index, 1);
    return true;
  }
}

module.exports = BookService;
