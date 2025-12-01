const BookService = require("../services/book.service");
const { success, error } = require("../utils/response");

class BookController {
  static getAll(req, res) {
    const books = BookService.getAll();
    res.json(success(books));
  }

  static getById(req, res) {
    const book = BookService.getById(req.params.id);
    if (!book) return res.status(404).json(error("Book not found"));
    res.json(success(book));
  }

  static create(req, res) {
    const book = BookService.create(req.body);
    res.status(201).json(success(book));
  }

  static update(req, res) {
    const updated = BookService.update(req.params.id, req.body);
    if (!updated) return res.status(404).json(error("Book not found"));
    res.json(success(updated));
  }

  static delete(req, res) {
    const removed = BookService.delete(req.params.id);
    if (!removed) return res.status(404).json(error("Book not found"));
    res.json(success({ message: "Deleted successfully" }));
  }
}

module.exports = BookController;
