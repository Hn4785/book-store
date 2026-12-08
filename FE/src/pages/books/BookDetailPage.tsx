import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, ShoppingCart } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { bookApi } from "../../api/bookApi";
import { cartApi } from "../../api/cartApi";
import { useAuth } from "../../contexts/AuthContext";
import type { Book } from "../../types/book";
import { formatVnd } from "../../utils/format";
import { Loading } from "../../components/feedback/Loading";
import { ErrorState } from "../../components/feedback/ErrorState";

type Notice = {
  kind: "success" | "error";
  text: string;
};

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [adding, setAdding] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setBook(null);
    setNotice(null);

    bookApi
      .detail(Number(id))
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Không tải được thông tin sách.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function addToCart() {
    if (!book || adding) return;

    if (!user) {
      navigate("/login", {
        state: { from: { pathname: `/books/${book.id}` } },
      });
      return;
    }

    if (user.role !== "CUSTOMER") {
      setNotice({
        kind: "error",
        text: "Tài khoản Admin không sử dụng chức năng giỏ hàng.",
      });
      return;
    }

    setAdding(true);
    setNotice(null);

    try {
      await cartApi.add({
        book_id: book.id,
        quantity: 1,
      });

      setNotice({
        kind: "success",
        text: "Đã thêm sách vào giỏ hàng.",
      });
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Không thể thêm sách.",
      });
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="page">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={17} />
          Quay lại danh mục
        </Link>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => window.location.reload()}
          />
        ) : book ? (
          <div className="book-detail card">
            <div className="detail-cover">
              <div className="cover-art cover-art-large">
                <BookOpen size={68} />
                <span>BOOKSHOP</span>
              </div>
            </div>

            <div className="detail-content">
              <p className="eyebrow">CHI TIẾT SÁCH</p>
              <h1>{book.title}</h1>
              <p className="detail-author">Tác giả: {book.author}</p>

              <div className="detail-price">
                {formatVnd(book.price)}
              </div>

              <p className="detail-stock">
                {book.stock > 0 ? (
                  <span className="status status-success">
                    Còn hàng · {book.stock} cuốn
                  </span>
                ) : (
                  <span className="status status-danger">
                    Tạm hết hàng
                  </span>
                )}
              </p>

              <div className="detail-description">
                <h3>Mô tả sách</h3>
                <p>
                  {book.description || "Chưa có mô tả cho cuốn sách này."}
                </p>
              </div>

              {notice && (
                <div
                  className={
                    notice.kind === "success"
                      ? "alert alert-success"
                      : "alert alert-error"
                  }
                  role={notice.kind === "error" ? "alert" : "status"}
                >
                  {notice.text}
                </div>
              )}

              <button
                className="btn btn-primary detail-add"
                disabled={adding || book.stock < 1 || !book.is_active}
                onClick={() => void addToCart()}
              >
                <ShoppingCart size={18} />
                {adding ? "Đang thêm..." : "Thêm vào giỏ hàng"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}