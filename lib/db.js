import { neon } from "@neondatabase/serverless";

// Kredensial dibaca dari environment variable, tidak ditulis di kode.
export function sql() {
  return neon(process.env.DATABASE_URL);
}

// Menu awal: dimasukkan otomatis hanya jika tabel masih kosong.
const SEED = [["Espresso", "Coffee", 18000, "Single shot, pekat dan harum."], ["Americano", "Coffee", 22000, "Espresso dengan air panas."], ["Cappuccino", "Coffee", 27000, "Espresso, susu, busa tebal."], ["Caffe Latte", "Coffee", 28000, "Espresso dan susu lembut."], ["Caramel Latte", "Coffee", 30000, "Latte dengan saus karamel."], ["Hazelnut Latte", "Coffee", 30000, "Latte dengan sirup hazelnut."], ["Mocha", "Coffee", 30000, "Espresso, cokelat, susu."], ["Es Kopi Susu Aren", "Coffee", 26000, "Kopi susu dengan gula aren."], ["Es Kopi Susu Rose", "Coffee", 28000, "Kopi susu dan sirup mawar."], ["V60 Manual Brew", "Coffee", 30000, "Seduh manual, biji pilihan."], ["Affogato", "Coffee", 32000, "Es krim vanila dan espresso."], ["Butter Croissant", "Pastry", 22000, "Mentega, renyah di luar."], ["Almond Croissant", "Pastry", 28000, "Isian krim almond."], ["Pain au Chocolat", "Pastry", 26000, "Croissant isi cokelat."], ["Cinnamon Roll", "Pastry", 24000, "Kayu manis dan glaze."], ["Blueberry Danish", "Pastry", 26000, "Selai blueberry dan krim."], ["Cheese Danish", "Pastry", 27000, "Krim keju gurih manis."], ["Butter Pretzel", "Pastry", 20000, "Pretzel hangat bermentega."], ["Banana Bread", "Pastry", 22000, "Pisang, lembap, wangi."], ["Strawberry Shortcake", "Cake", 35000, "Sponge, krim, stroberi."], ["Basque Burnt Cheesecake", "Cake", 38000, "Creamy, atas gosong."], ["Red Velvet", "Cake", 33000, "Lembut dengan cream cheese."], ["Tiramisu", "Cake", 36000, "Kopi, mascarpone, kakao."], ["Chocolate Fudge", "Cake", 34000, "Cokelat pekat dan basah."], ["Lemon Tart", "Cake", 32000, "Segar, asam manis."], ["Carrot Cake", "Cake", 33000, "Wortel, kayu manis, kenari."], ["Matcha Cream Cake", "Cake", 36000, "Matcha dan krim ringan."]];

export async function ensureTable(db) {
  await db`CREATE TABLE IF NOT EXISTS produk (
    id SERIAL PRIMARY KEY,
    nama TEXT NOT NULL,
    harga INTEGER NOT NULL,
    kategori TEXT DEFAULT 'Coffee',
    deskripsi TEXT,
    dibuat TIMESTAMPTZ DEFAULT now()
  )`;
  await db`CREATE TABLE IF NOT EXISTS pesanan (
    id SERIAL PRIMARY KEY,
    nama TEXT NOT NULL,
    rincian TEXT NOT NULL,
    total INTEGER NOT NULL,
    dibuat TIMESTAMPTZ DEFAULT now()
  )`;
  const [{ c }] = await db`SELECT count(*)::int AS c FROM produk`;
  if (c === 0) {
    await db.transaction(
      SEED.map(
        ([nama, kategori, harga, deskripsi]) =>
          db`INSERT INTO produk (nama, kategori, harga, deskripsi) VALUES (${nama}, ${kategori}, ${harga}, ${deskripsi})`
      )
    );
  }
}
