import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../../types/api";
import { useAuth } from "../../contexts/AuthContext";

const TEST_ACCOUNTS = [
  {
    label: "Admin kiểm thử",
    username: "admin",
    password: "12345678",
  },
  {
    label: "Khách hàng kiểm thử",
    username: "nguyenvana01",
    password: "nguyenvana01",
  },
];

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || "/";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await login({ identifier: identifier.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Đăng nhập thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function copyValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyMessage(`Đã sao chép ${label}.`);
    } catch {
      setCopyMessage("Không sao chép được. Hãy chọn thông tin rồi copy thủ công.");
    }
  }

  function fillLoginForm(username: string, accountPassword: string) {
    setIdentifier(username);
    setPassword(accountPassword);
    setError("");
    setCopyMessage("Đã điền thông tin vào form đăng nhập.");
  }

  return (
    <section className="page">
      <div className="container">
        <form className="form-card card" onSubmit={submit}>
          <p className="eyebrow">CHÀO MỪNG TRỞ LẠI</p>
          <h1>Đăng nhập</h1>
          <p className="muted">
            Đăng nhập để quản lý giỏ hàng và đơn hàng của bạn.
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="identifier">Email hoặc tên người dùng</label>
            <input
              id="identifier"
              autoComplete="username"
              required
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="email hoặc tên người dùng"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Mật khẩu</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Nhập mật khẩu"
            />
          </div>

          <div className="card panel">
            <h2>Tài khoản dùng để kiểm thử</h2>
            <p className="muted">
              Đây là tài khoản thử nghiệm. Không dùng cho dữ liệu thật.
            </p>

            {TEST_ACCOUNTS.map((account) => (
              <div className="card panel" key={account.label}>
                <h3>{account.label}</h3>

                <p>
                  Tên đăng nhập: <code>{account.username}</code>{" "}
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() =>
                      void copyValue(account.username, "tên đăng nhập")
                    }
                  >
                    Sao chép
                  </button>
                </p>

                <p>
                  Mật khẩu: <code>{account.password}</code>{" "}
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() =>
                      void copyValue(account.password, "mật khẩu")
                    }
                  >
                    Sao chép
                  </button>
                </p>

                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() =>
                    fillLoginForm(account.username, account.password)
                  }
                >
                  Điền vào form đăng nhập
                </button>
              </div>
            ))}

            {copyMessage && <p role="status">{copyMessage}</p>}
          </div>

          <button
            className="btn btn-primary form-submit"
            type="submit"
            disabled={busy}
          >
            {busy ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <p className="form-switch">
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </p>
        </form>
      </div>
    </section>
  );
}