
"use client";
import { useEffect, useRef, useState } from "react";

const rp = (n) => "Rp" + Number(n).toLocaleString("id-ID");
const TABS = ["Semua", "Coffee", "Pastry", "Cake"];
const LARGE = 5000;
const OPSI = {
  Coffee: [
    { key: "suhu", label: "Suhu", pilihan: ["Hot", "Ice"] },
    { key: "gula", label: "Gula", pilihan: ["Less sugar", "Normal"] },
    { key: "ukuran", label: "Ukuran", pilihan: ["Regular", "Large"] },
  ],
  Pastry: [{ key: "saji", label: "Penyajian", pilihan: ["Dihangatkan", "Biasa"] }],
  Cake: [{ key: "saji", label: "Penyajian", pilihan: ["Dingin", "Suhu ruang"] }],
};

function Illus({ kategori }) {
  const s = { stroke: "#8f4a6b", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  return (
    <svg viewBox="0 0 200 150" role="img" aria-label={"Ilustrasi " + kategori} className="illus">
      <ellipse cx="100" cy="132" rx="72" ry="9" fill="#f0c9d8" />
      {kategori === "Pastry" ? (
        <g>
          <path d="M28 104Q36 52 100 46Q164 52 172 104Q140 86 100 88Q60 86 28 104z" fill="#e9b872" {...s} />
          <path d="M62 62Q70 90 66 96M88 52Q94 86 90 90M112 52Q106 86 110 90M138 62Q130 90 134 96" fill="none" {...s} strokeWidth="2.5" />
        </g>
      ) : kategori === "Cake" ? (
        <g>
          <path d="M40 112V74l120-24v62z" fill="#fff" {...s} />
          <path d="M40 92l120-24" stroke="#d98fae" strokeWidth="10" />
          <circle cx="62" cy="62" r="9" fill="#e5547f" {...s} strokeWidth="2.5" />
        </g>
      ) : (
        <g>
          <path d="M54 62h92v26a46 46 0 0 1-92 0z" fill="#fff" {...s} />
          <path d="M146 70h10a14 14 0 0 1 0 28h-12" fill="none" {...s} />
          <ellipse cx="100" cy="62" rx="46" ry="8" fill="#b57b5a" />
          <path d="M84 46q-7-10 0-20M102 46q-7-10 0-20M120 46q-7-10 0-20" fill="none" stroke="#d98fae" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

// Foto produk: public/images/menu/<nama-produk>.jpg, lalu public/images/<kategori>.jpg, lalu ilustrasi.
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function Foto({ p }) {
  const [step, setStep] = useState(0);
  const ref = useRef(null);
  const src = ["/images/menu/" + slug(p.nama) + ".jpg", "/images/" + p.kategori.toLowerCase() + ".jpg"][step];
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setStep((s) => s + 1);
  }, [src]);
  if (!src) return <Illus kategori={p.kategori} />;
  return <img ref={ref} src={src} alt={p.nama} className="foto" onError={() => setStep((s) => s + 1)} />;
}

export default function Menu({ products, onPesan }) {
  const [tab, setTab] = useState("Semua");
  const [pilih, setPilih] = useState(null);
  const [opsi, setOpsi] = useState({});
  const [qty, setQty] = useState(1);
  const [catatan, setCatatan] = useState("");
  const [cart, setCart] = useState([]);
  const [lihat, setLihat] = useState(false);
  const [pesan, setPesan] = useState("");
  const [nama, setNama] = useState("");
  const [kirim, setKirim] = useState(false);
  const [err, setErr] = useState("");

  const daftar = products.filter((p) => tab === "Semua" || p.kategori === tab);
  const satuan = (p, o) => p.harga + (o.ukuran === "Large" ? LARGE : 0);
  const total = cart.reduce((s, i) => s + i.subtotal, 0);
  const jumlah = cart.reduce((s, i) => s + i.qty, 0);

  function buka(p) {
    const awal = {};
    (OPSI[p.kategori] || []).forEach((o) => (awal[o.key] = o.pilihan[0]));
    setOpsi(awal);
    setQty(1);
    setCatatan("");
    setPilih(p);
  }
  function tambah() {
    setCart([...cart, { id: Date.now(), nama: pilih.nama, opsi, qty, catatan, subtotal: satuan(pilih, opsi) * qty }]);
    setPilih(null);
    setPesan("");
  }
  async function checkout() {
    if (!nama.trim()) {
      setErr("Isi nama pemesan dulu ya.");
      return;
    }
    setKirim(true);
    setErr("");
    const rincian = cart
      .map((i) => i.qty + "x " + i.nama + " (" + Object.values(i.opsi).join(", ") + (i.catatan ? "; " + i.catatan : "") + ")")
      .join("; ");
    const r = await onPesan({ nama: nama.trim(), rincian, total });
    setKirim(false);
    if (r && r.ok) {
      setPesan("Terima kasih, " + nama.trim() + "! Pesananmu sudah tercatat.");
      setCart([]);
      setLihat(false);
      setNama("");
    } else {
      setErr("Pesanan belum bisa disimpan. Coba lagi ya.");
    }
  }

  return (
    <section id="menu" className="menu">
      <div className="mhead">
        <h2>Menu kami</h2>
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={"chip" + (tab === t ? " on" : "")} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="bar">
        <span>
          {pesan || (
            <>
              Pesanan kamu · <strong>{jumlah} item</strong> · {rp(total)}
            </>
          )}
        </span>
        <button className="solid" onClick={() => setLihat(!lihat)}>
          {lihat ? "Tutup pesanan" : "Lihat pesanan"}
        </button>
      </div>

      {lihat && (
        <div className="card cart">
          {cart.length === 0 && <p className="muted">Belum ada pesanan. Pilih menu dulu ya.</p>}
          {cart.map((i) => (
            <div key={i.id} className="crow">
              <div>
                <strong>
                  {i.qty}x {i.nama}
                </strong>
                <p className="muted">
                  {Object.values(i.opsi).join(" · ")}
                  {i.catatan ? " · " + i.catatan : ""}
                </p>
              </div>
              <span>{rp(i.subtotal)}</span>
              <button className="ghost" onClick={() => setCart(cart.filter((c) => c.id !== i.id))}>
                Hapus
              </button>
            </div>
          ))}
          {cart.length > 0 && (
            <>
              <div className="crow total">
                <strong>Total</strong>
                <strong>{rp(total)}</strong>
              </div>
              <label className="opt">
                <span className="muted">Nama pemesan</span>
                <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Naya" />
              </label>
              {err && <p className="warn">{err}</p>}
              <button className="solid wide" disabled={kirim} onClick={checkout}>
                {kirim ? "Menyimpan..." : "Pesan sekarang"}
              </button>
            </>
          )}
        </div>
      )}

      <p className="muted count">{daftar.length} produk dari database</p>
      <div className="pgrid">
        {daftar.map((p) => (
          <div key={p.id} className="pcard">
            <div className="ph">
              <Foto p={p} />
            </div>
            <div className="prow">
              <strong>{p.nama}</strong>
              <span className="price">{rp(p.harga)}</span>
            </div>
            <p className="muted grow">{p.deskripsi}</p>
            <button className="solid" onClick={() => buka(p)}>
              Pilih
            </button>
          </div>
        ))}
      </div>

      {pilih && (
        <div className="overlay" onClick={() => setPilih(null)}>
          <div className="dialog" role="dialog" aria-modal="true" aria-label={"Pilih " + pilih.nama} onClick={(e) => e.stopPropagation()}>
            <div className="dph">
              <Foto key={pilih.id} p={pilih} />
            </div>
            <div className="dbody">
              <span className="tag">{pilih.kategori}</span>
              <h2>{pilih.nama}</h2>
              <p className="muted">
                {pilih.deskripsi} {rp(pilih.harga)}
              </p>
              {(OPSI[pilih.kategori] || []).map((o) => (
                <div key={o.key} className="opt">
                  <div className="muted">{o.label}</div>
                  <div className="tabs">
                    {o.pilihan.map((v) => (
                      <button key={v} className={"chip" + (opsi[o.key] === v ? " on" : "")} aria-pressed={opsi[o.key] === v} onClick={() => setOpsi({ ...opsi, [o.key]: v })}>
                        {v}
                        {v === "Large" ? " +" + rp(LARGE) : ""}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="opt">
                <div className="muted">Jumlah</div>
                <div className="qty">
                  <button className="round" aria-label="Kurangi" onClick={() => setQty(Math.max(1, qty - 1))}>
                    −
                  </button>
                  <strong>{qty}</strong>
                  <button className="round" aria-label="Tambah" onClick={() => setQty(qty + 1)}>
                    +
                  </button>
                </div>
              </div>
              <label className="opt">
                <span className="muted">Catatan</span>
                <input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: es batu sedikit" />
              </label>
              <button className="solid wide" onClick={tambah}>
                Tambah ke pesanan · {rp(satuan(pilih, opsi) * qty)}
              </button>
              <button className="ghost wide" onClick={() => setPilih(null)}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
