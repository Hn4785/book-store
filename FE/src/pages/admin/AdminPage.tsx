import { useCallback, useEffect, useState } from "react";
import { http } from "../../api/http";
import type { Book } from "../../types/book";
import type { PaginatedResponse } from "../../types/api";
import type { OrderSummary, OrderStatus } from "../../types/order";
import { formatVnd, statusLabel } from "../../utils/format";
import { Loading } from "../../components/feedback/Loading";
import { ErrorState } from "../../components/feedback/ErrorState";

const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELED"],
  CONFIRMED: ["SHIPPING", "CANCELED"],
  SHIPPING: ["COMPLETED"],
  COMPLETED: [],
  CANCELED: [],
};

export default function AdminPage() {
  const [tab, setTab] = useState<"books" | "orders">("books");
  const [books, setBooks] = useState<Book[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");

  const [busy, setBusy] = useState(false);
  const [busyBookId, setBusyBookId] = useState<number | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [bookData, orderData] = await Promise.all([
        http.get<PaginatedResponse<Book>>(
          "books/admin/?page=1&page_size=100",
        ),
        http.get<PaginatedResponse<OrderSummary>>(
          "orders/admin/?page=1&page_size=100",
        ),
      ]);

      setBooks(bookData.results);
      setOrders(orderData.results);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không tải được dữ liệu quản trị.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await http.post<Book>("books/admin/", {
        title: title.trim(),
        author: author.trim(),
        description: description.trim(),
        price,
        stock: Number(stock),
      });

      setTitle("");
      setAuthor("");
      setDescription("");
      setPrice("");
      setStock("0");
      setNotice("Đã tạo sách.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không tạo được sách.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(book: Book) {
    if (!window.confirm(`Ngừng bán sách “${book.title}”?`)) {
      return;
    }

    setBusyBookId(book.id);
    setError("");
    setNotice("");

    try {
      await http.post(
        `books/admin/${book.id}/deactivate/`,
        {},
      );

      setNotice(`Đã ngừng bán sách “${book.title}”.`);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể ngừng bán sách.",
      );
    } finally {
      setBusyBookId(null);
    }
  }

  async function updateStatus(order: OrderSummary, newStatus: OrderStatus) {
    setBusyOrderId(order.id);
    setError("");
    setNotice("");

    try {
      await http.patch(
        `orders/admin/${order.id}/status/`,
        { status: newStatus },
      );

      setNotice(`Đã cập nhật đơn ${order.order_code}.`);
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không cập nhật được trạng thái đơn hàng.",
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  return (
    <section className="page">
      <div className="container">
        <div className="page-heading">
          <div>
            <p className="eyebrow">ADMIN CONSOLE</p>
            <h1>Quản trị BookShop</h1>
            <p className="muted">
              Quản lý danh mục sách và xử lý đơn hàng.
            </p>
          </div>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={`btn ${tab === "books" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab("books")}
          >
            Quản lý sách
          </button>
          <button
            type="button"
            className={`btn ${tab === "orders" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab("orders")}
          >
            Quản lý đơn hàng
          </button>
        </div>

        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}

        {error && (
          <ErrorState message={error} onRetry={() => void load()} />
        )}

        {loading ? (
          <Loading />
        ) : tab === "books" ? (
          <div className="admin-grid">
            <form className="card panel" onSubmit={createBook}>
              <h2>Thêm sách mới</h2>

              <div className="field">
                <label htmlFor="title">Tên sách</label>
                <input
                  id="title"
                  required
                  maxLength={150}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="author">Tác giả</label>
                <input
                  id="author"
                  required
                  maxLength={150}
                  value={author}
                  onChange={(event) => setAuthor(event.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="description">Mô tả</label>
                <textarea
                  id="description"
                  maxLength={5000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="price">Giá (VND)</label>
                <input
                  id="price"
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="stock">Tồn kho</label>
                <input
                  id="stock"
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                />
              </div>

              <button className="btn btn-primary" disabled={busy}>
                {busy ? "Đang lưu..." : "Tạo sách"}
              </button>
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Sách</th>
                    <th>Giá</th>
                    <th>Tồn</th>
                    <th>Trạng thái</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td>
                        <strong>{book.title}</strong>
                        <br />
                        <small>{book.author}</small>
                      </td>
                      <td>{formatVnd(book.price)}</td>
                      <td>{book.stock}</td>
                      <td>{book.is_active ? "Đang bán" : "Ngừng bán"}</td>
                      <td>
                        {book.is_active && (
                          <button
                            type="button"
                            className="btn btn-outline btn-small"
                            disabled={busyBookId === book.id}
                            onClick={() => void deactivate(book)}
                          >
                            {busyBookId === book.id
                              ? "Đang xử lý..."
                              : "Ngừng bán"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {books.length === 0 && (
                    <tr>
                      <td colSpan={5}>Chưa có sách nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Cập nhật trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const options = [
                    order.status,
                    ...NEXT_STATUSES[order.status],
                  ];

                  return (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.order_code}</strong>
                      </td>
                      <td>{formatVnd(order.total)}</td>
                      <td>{statusLabel(order.status)}</td>
                      <td>
                        <select
                          aria-label={`Trạng thái đơn ${order.order_code}`}
                          value={order.status}
                          disabled={busyOrderId === order.id || options.length === 1}
                          onChange={(event) =>
                            void updateStatus(
                              order,
                              event.target.value as OrderStatus,
                            )
                          }
                        >
                          {options.map((status) => (
                            <option key={status} value={status}>
                              {statusLabel(status)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={4}>Chưa có đơn hàng nào.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}