import { revalidatePath } from "next/cache";
import { sql, ensureTable } from "../lib/db";
import Menu from "./Menu";

export const dynamic = "force-dynamic";

// Ganti nama kedai di sini (dan di title pada app/layout.js)
const SHOP = "Little Bloom Café";

async function tambahProduk(formData) {
  "use server";
  const nama = String(formData.get("nama") || "").trim();
  const harga = parseInt(formData.get("harga"), 10);
  const kategori = String(formData.get("kategori") || "Coffee");
  const deskripsi = String(formData.get("deskripsi") || "").trim();
  if (!nama || !Number.isFinite(harga) || harga < 0) return;
  try {
    const db = sql();
    await ensureTable(db);
    await db`INSERT INTO produk (nama, harga, kategori, deskripsi)
             VALUES (${nama}, ${harga}, ${kategori}, ${deskripsi})`;
  } catch {
    return;
  }
  revalidatePath("/");
}

async function buatPesanan(data) {
  "use server";
  const nama = String(data?.nama || "").trim().slice(0, 60);
  const rincian = String(data?.rincian || "").slice(0, 1000);
  const total = parseInt(data?.total, 10);
  if (!nama || !rincian || !Number.isFinite(total) || total < 0) return { ok: false };
  try {
    const db = sql();
    await ensureTable(db);
    await db`INSERT INTO pesanan (nama, rincian, total) VALUES (${nama}, ${rincian}, ${total})`;
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

async function ambilProduk() {
  try {
    const db = sql();
    await ensureTable(db);
    const rows = await db`SELECT id, nama, harga, kategori, deskripsi FROM produk ORDER BY id`;
    return { rows, error: null };
  } catch {
    return {
      rows: [],
      error: "Database belum terhubung. Tambahkan database Neon lewat menu Storage di Vercel.",
    };
  }
}

export default async function Home() {
  const { rows, error } = await ambilProduk();
  return (
    <div className="wrap">
      <nav className="nav">
        <strong className="logo">{SHOP}</strong>
        <div className="links">
          <a href="#menu">Menu</a>
          <a href="#lokasi">Lokasi</a>
        </div>
      </nav>

      <header className="hero">
        <p className="eyebrow">COFFEE · PASTRY · CAKE</p>
        <h1>{SHOP}</h1>
        <p className="sub">Secangkir kopi hangat, pastry renyah, dan cake lembut dalam suasana yang manis dan nyaman.</p>
      </header>

      {error && <p className="warn">{error}</p>}
      <Menu products={rows} onPesan={buatPesanan} />

      <section id="tambah" className="staf-wrap">
        <details className="card staf">
          <summary>Khusus staf kedai: Tambah produk (menu baru)</summary>
          <form action={tambahProduk}>
            <p className="muted">Data disimpan ke database Postgres.</p>
            <label>
              Nama produk
              <input name="nama" placeholder="Contoh: Latte Caramel" required />
            </label>
            <label>
              Kategori
              <select name="kategori">
                <option>Coffee</option>
                <option>Pastry</option>
                <option>Cake</option>
              </select>
            </label>
            <label>
              Harga (Rp)
              <input name="harga" type="number" min="0" placeholder="25000" required />
            </label>
            <label>
              Deskripsi
              <textarea name="deskripsi" rows="3" placeholder="Keterangan singkat produk" />
            </label>
            <button type="submit" className="solid wide">Simpan produk</button>
          </form>
        </details>
      </section>

      <section id="lokasi" className="loc">
        <h2>Kunjungi kami</h2>
        <div>
          <strong>Alamat</strong>
          <p>Jl. Kemang Raya No. 18, Kemang<br />Jakarta Selatan 12730</p>
        </div>
        <div>
          <strong>Jam buka</strong>
          <p>Setiap hari<br />08.00 – 22.00 WIB</p>
        </div>
        <div>
          <strong>Kontak</strong>
          <p>WhatsApp 0812-3456-7890<br />Instagram @littlebloom.cafe<br />TikTok @littlebloom.cafe</p>
        </div>
      </section>

      <footer>
        <span>Dibuat oleh Annaya Aiki Andani Putri, NIM 241011701227</span>
        <span>Tugas Cloud Computing, di-deploy di Vercel</span>
      </footer>
    </div>
  );
}
