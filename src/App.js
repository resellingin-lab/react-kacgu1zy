import React from "react";
import "./style.css";

export default function App() {
  return (
    <div>
      <h1>Hello StackBlitz!</h1>
      <p>Start editing to see some magic happen :)</p>
    </div>
  );
}
import { useState } from "react";

const initialProducts = [
  { id: 1, name: "Office Chair", category: "Furniture", quantity: 24, price: 4500, costPrice: 3200 },
  { id: 2, name: "Laptop Stand", category: "Electronics", quantity: 5, price: 1200, costPrice: 800 },
  { id: 3, name: "Wireless Mouse", category: "Electronics", quantity: 12, price: 850, costPrice: 500 },
];

const CATEGORIES = ["Electronics", "Furniture", "Stationery", "Clothing", "Food", "Tools", "Other"];

const getStatus = (qty) => {
  if (qty === 0) return "Out of Stock";
  if (qty <= 5) return "Low Stock";
  return "In Stock";
};

const statusColor = {
  "In Stock": { bg: "#0d3320", text: "#2dff8f", dot: "#2dff8f" },
  "Low Stock": { bg: "#3a2800", text: "#ffb800", dot: "#ffb800" },
  "Out of Stock": { bg: "#3a0000", text: "#ff4d4d", dot: "#ff4d4d" },
};

const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const inputStyle = {
  width: "100%", background: "#0a0c0f", border: "1px solid #1a1f25",
  borderRadius: 8, color: "#e8eaed", padding: "10px 14px",
  fontSize: 13, fontFamily: "'IBM Plex Mono', monospace", outline: "none",
  boxSizing: "border-box", transition: "border 0.2s",
};
const labelStyle = { fontSize: 10, color: "#6b7280", letterSpacing: "0.12em", display: "block", marginBottom: 6 };

export default function AYAMZInventory() {
  const [products, setProducts] = useState(initialProducts);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [activeTab, setActiveTab] = useState("inventory");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  // Inventory modal
  const [showProdModal, setShowProdModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [prodForm, setProdForm] = useState({ name: "", category: "Electronics", quantity: "", price: "", costPrice: "" });
  const [prodError, setProdError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  // Sale modal
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [saleForm, setSaleForm] = useState({ productId: "", qty: "", salePrice: "", customer: "", note: "" });
  const [saleError, setSaleError] = useState("");

  // Purchase modal
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseForm, setPurchaseForm] = useState({ productId: "", qty: "", costPrice: "", supplier: "", note: "" });
  const [purchaseError, setPurchaseError] = useState("");

  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // Stats
  const totalSaleRevenue = sales.reduce((s, x) => s + x.total, 0);
  const totalPurchaseCost = purchases.reduce((s, x) => s + x.total, 0);
  const totalProfit = sales.reduce((s, x) => {
    const p = products.find(pr => pr.id === x.productId);
    return s + (x.salePrice - (p ? p.costPrice : 0)) * x.qty;
  }, 0);
  const inventoryValue = products.reduce((s, p) => s + p.price * p.quantity, 0);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || p.category === filterCat;
    return matchSearch && matchCat;
  });

  // --- Inventory CRUD ---
  const openAdd = () => {
    setEditProduct(null);
    setProdForm({ name: "", category: "Electronics", quantity: "", price: "", costPrice: "" });
    setProdError(""); setShowProdModal(true);
  };
  const openEdit = (p) => {
    setEditProduct(p);
    setProdForm({ name: p.name, category: p.category, quantity: p.quantity, price: p.price, costPrice: p.costPrice || "" });
    setProdError(""); setShowProdModal(true);
  };
  const handleProdSubmit = () => {
    if (!prodForm.name.trim()) return setProdError("Product name is required.");
    if (!prodForm.quantity || isNaN(prodForm.quantity) || Number(prodForm.quantity) < 0) return setProdError("Enter a valid quantity.");
    if (!prodForm.price || isNaN(prodForm.price) || Number(prodForm.price) < 0) return setProdError("Enter a valid sale price.");
    const qty = Number(prodForm.quantity), price = Number(prodForm.price), costPrice = Number(prodForm.costPrice) || 0;
    if (editProduct) {
      setProducts(prev => prev.map(p => p.id === editProduct.id ? { ...p, name: prodForm.name.trim(), category: prodForm.category, quantity: qty, price, costPrice } : p));
      showToast("Product updated!");
    } else {
      setProducts(prev => [...prev, { id: Date.now(), name: prodForm.name.trim(), category: prodForm.category, quantity: qty, price, costPrice }]);
      showToast("Product added!");
    }
    setShowProdModal(false);
  };
  const handleDelete = () => {
    setProducts(prev => prev.filter(p => p.id !== deleteId));
    setDeleteId(null); showToast("Product deleted.", "error");
  };

  // --- Sale ---
  const openSale = () => {
    setSaleForm({ productId: products[0]?.id || "", qty: "", salePrice: "", customer: "", note: "" });
    setSaleError(""); setShowSaleModal(true);
  };
  const handleSaleSubmit = () => {
    const prod = products.find(p => p.id === Number(saleForm.productId));
    if (!prod) return setSaleError("Select a product.");
    if (!saleForm.qty || isNaN(saleForm.qty) || Number(saleForm.qty) <= 0) return setSaleError("Enter a valid quantity.");
    if (Number(saleForm.qty) > prod.quantity) return setSaleError(`Only ${prod.quantity} units available.`);
    if (!saleForm.salePrice || isNaN(saleForm.salePrice) || Number(saleForm.salePrice) <= 0) return setSaleError("Enter a valid sale price.");
    const qty = Number(saleForm.qty), salePrice = Number(saleForm.salePrice);
    setProducts(prev => prev.map(p => p.id === prod.id ? { ...p, quantity: p.quantity - qty } : p));
    setSales(prev => [{
      id: Date.now(), productId: prod.id, productName: prod.name,
      qty, salePrice, total: qty * salePrice,
      customer: saleForm.customer.trim() || "Walk-in",
      note: saleForm.note.trim(), date: new Date().toISOString(),
    }, ...prev]);
    showToast(`Sale recorded — ${fmt(qty * salePrice)}`);
    setShowSaleModal(false);
  };

  // --- Purchase ---
  const openPurchase = () => {
    setPurchaseForm({ productId: products[0]?.id || "", qty: "", costPrice: "", supplier: "", note: "" });
    setPurchaseError(""); setShowPurchaseModal(true);
  };
  const handlePurchaseSubmit = () => {
    const prod = products.find(p => p.id === Number(purchaseForm.productId));
    if (!prod) return setPurchaseError("Select a product.");
    if (!purchaseForm.qty || isNaN(purchaseForm.qty) || Number(purchaseForm.qty) <= 0) return setPurchaseError("Enter a valid quantity.");
    if (!purchaseForm.costPrice || isNaN(purchaseForm.costPrice) || Number(purchaseForm.costPrice) <= 0) return setPurchaseError("Enter a valid cost price.");
    const qty = Number(purchaseForm.qty), costPrice = Number(purchaseForm.costPrice);
    setProducts(prev => prev.map(p => p.id === prod.id ? { ...p, quantity: p.quantity + qty, costPrice } : p));
    setPurchases(prev => [{
      id: Date.now(), productId: prod.id, productName: prod.name,
      qty, costPrice, total: qty * costPrice,
      supplier: purchaseForm.supplier.trim() || "Unknown Supplier",
      note: purchaseForm.note.trim(), date: new Date().toISOString(),
    }, ...prev]);
    showToast(`Purchase recorded — ${fmt(qty * costPrice)}`, "info");
    setShowPurchaseModal(false);
  };

  const tabs = [
    { id: "inventory", label: "INVENTORY" },
    { id: "sales", label: "SALES" },
    { id: "purchases", label: "PURCHASES" },
    { id: "dashboard", label: "DASHBOARD" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0c0f", fontFamily: "'IBM Plex Mono', monospace", color: "#e8eaed", position: "relative" }}>
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "linear-gradient(rgba(45,255,143,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(45,255,143,0.025) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 1000,
          background: toast.type === "error" ? "#3a0000" : toast.type === "info" ? "#001a3a" : "#0d3320",
          border: `1px solid ${toast.type === "error" ? "#ff4d4d" : toast.type === "info" ? "#60a5fa" : "#2dff8f"}`,
          color: toast.type === "error" ? "#ff4d4d" : toast.type === "info" ? "#60a5fa" : "#2dff8f",
          padding: "12px 22px", borderRadius: 8, fontSize: 13,
          fontFamily: "'IBM Plex Mono', monospace",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          animation: "slideIn 0.3s ease", zIndex: 9999,
        }}>
          {toast.type === "error" ? "✕ " : "✓ "}{toast.msg}
        </div>
      )}

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto", padding: "0 24px 48px" }}>

        {/* Header */}
        <div style={{ padding: "28px 0 20px", borderBottom: "1px solid #1a1f25", marginBottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, background: "linear-gradient(135deg, #2dff8f, #00b359)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900, color: "#0a0c0f" }}>A</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "0.1em", color: "#fff" }}>AYAMZ</div>
              <div style={{ fontSize: 9, color: "#2dff8f", letterSpacing: "0.22em", marginTop: -1 }}>INVENTORY SYSTEM</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={openPurchase} style={{
              background: "#001a3a", border: "1px solid #60a5fa", color: "#60a5fa",
              padding: "9px 18px", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em",
            }}>+ PURCHASE</button>
            <button onClick={openSale} style={{
              background: "#0d3320", border: "1px solid #2dff8f", color: "#2dff8f",
              padding: "9px 18px", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em",
            }}>+ SALE</button>
            <button onClick={openAdd} style={{
              background: "linear-gradient(135deg, #2dff8f, #00c96e)", color: "#0a0c0f",
              border: "none", borderRadius: 8, padding: "9px 18px",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, cursor: "pointer",
            }}>+ PRODUCT</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid #1a1f25", marginBottom: 28 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding: "14px 22px", background: "none", border: "none",
              borderBottom: activeTab === t.id ? "2px solid #2dff8f" : "2px solid transparent",
              color: activeTab === t.id ? "#2dff8f" : "#4b5563",
              fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 700,
              letterSpacing: "0.12em", cursor: "pointer", transition: "all 0.15s",
            }}>{t.label}</button>
          ))}
        </div>

        {/* ====== DASHBOARD ====== */}
        {activeTab === "dashboard" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "INVENTORY VALUE", value: fmt(inventoryValue), accent: "#60a5fa", sub: `${products.length} products` },
                { label: "TOTAL SALES", value: fmt(totalSaleRevenue), accent: "#2dff8f", sub: `${sales.length} transactions` },
                { label: "TOTAL PURCHASES", value: fmt(totalPurchaseCost), accent: "#ffb800", sub: `${purchases.length} transactions` },
                { label: "GROSS PROFIT", value: fmt(totalProfit), accent: totalProfit >= 0 ? "#2dff8f" : "#ff4d4d", sub: "Sales − Cost" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, padding: "22px 20px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.accent, opacity: 0.7 }} />
                  <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.15em", marginBottom: 8 }}>{s.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: s.accent }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: "#4b5563", marginTop: 4 }}>{s.sub}</div>
                </div>
              ))}
            </div>
            {/* Recent Activity */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 10, color: "#2dff8f", letterSpacing: "0.15em", marginBottom: 16 }}>RECENT SALES</div>
                {sales.length === 0 ? <div style={{ color: "#4b5563", fontSize: 12 }}>No sales yet.</div> : sales.slice(0, 5).map(s => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #12161b", fontSize: 12 }}>
                    <div><div style={{ color: "#e8eaed" }}>{s.productName}</div><div style={{ color: "#4b5563", fontSize: 10 }}>{s.customer} · {fmtDate(s.date)}</div></div>
                    <div style={{ color: "#2dff8f", fontWeight: 700 }}>{fmt(s.total)}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: "0.15em", marginBottom: 16 }}>RECENT PURCHASES</div>
                {purchases.length === 0 ? <div style={{ color: "#4b5563", fontSize: 12 }}>No purchases yet.</div> : purchases.slice(0, 5).map(p => (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #12161b", fontSize: 12 }}>
                    <div><div style={{ color: "#e8eaed" }}>{p.productName}</div><div style={{ color: "#4b5563", fontSize: 10 }}>{p.supplier} · {fmtDate(p.date)}</div></div>
                    <div style={{ color: "#60a5fa", fontWeight: 700 }}>{fmt(p.total)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====== INVENTORY TAB ====== */}
        {activeTab === "inventory" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "TOTAL PRODUCTS", value: products.length, accent: "#60a5fa" },
                { label: "IN STOCK", value: products.filter(p => p.quantity > 5).length, accent: "#2dff8f" },
                { label: "LOW STOCK", value: products.filter(p => p.quantity > 0 && p.quantity <= 5).length, accent: "#ffb800" },
                { label: "OUT OF STOCK", value: products.filter(p => p.quantity === 0).length, accent: "#ff4d4d" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 10, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.accent, opacity: 0.6 }} />
                  <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.15em", marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: s.accent }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
                style={{ ...inputStyle, width: 210 }}
                onFocus={e => e.target.style.border = "1px solid #2dff8f"}
                onBlur={e => e.target.style.border = "1px solid #1a1f25"} />
              {["All", ...CATEGORIES].map(c => (
                <button key={c} onClick={() => setFilterCat(c)} style={{
                  padding: "7px 12px", borderRadius: 6, fontSize: 10, cursor: "pointer",
                  fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.05em",
                  border: filterCat === c ? "1px solid #2dff8f" : "1px solid #1a1f25",
                  background: filterCat === c ? "#0d3320" : "#0f1318",
                  color: filterCat === c ? "#2dff8f" : "#6b7280",
                }}>{c}</button>
              ))}
            </div>

            <div style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #1a1f25" }}>
                    {["PRODUCT NAME", "CATEGORY", "QTY", "SALE PRICE", "COST PRICE", "STATUS", "ACTIONS"].map(h => (
                      <th key={h} style={{ padding: "13px 18px", textAlign: "left", fontSize: 9, color: "#4b5563", letterSpacing: "0.15em", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "#4b5563", fontSize: 12 }}>No products found.</td></tr>
                  ) : filtered.map((p, i) => {
                    const sc = statusColor[getStatus(p.quantity)];
                    return (
                      <tr key={p.id} style={{ borderBottom: "1px solid #12161b", background: i % 2 ? "#0b0e12" : "transparent" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#131820"}
                        onMouseLeave={e => e.currentTarget.style.background = i % 2 ? "#0b0e12" : "transparent"}>
                        <td style={{ padding: "13px 18px", fontSize: 13, fontWeight: 600, color: "#e8eaed" }}>{p.name}</td>
                        <td style={{ padding: "13px 18px", fontSize: 11, color: "#9ca3af" }}>{p.category}</td>
                        <td style={{ padding: "13px 18px", fontSize: 13, fontWeight: 600, color: p.quantity === 0 ? "#ff4d4d" : p.quantity <= 5 ? "#ffb800" : "#e8eaed" }}>{p.quantity}</td>
                        <td style={{ padding: "13px 18px", fontSize: 12, color: "#e8eaed" }}>{fmt(p.price)}</td>
                        <td style={{ padding: "13px 18px", fontSize: 12, color: "#9ca3af" }}>{fmt(p.costPrice || 0)}</td>
                        <td style={{ padding: "13px 18px" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: sc.bg, color: sc.text, padding: "3px 9px", borderRadius: 20, fontSize: 9, fontWeight: 600, letterSpacing: "0.08em" }}>
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: sc.dot, display: "inline-block" }} />
                            {getStatus(p.quantity).toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: "13px 18px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button onClick={() => openEdit(p)} style={{ background: "#1a2030", border: "1px solid #2a3040", color: "#60a5fa", padding: "4px 10px", borderRadius: 5, fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>EDIT</button>
                            <button onClick={() => setDeleteId(p.id)} style={{ background: "#1f1214", border: "1px solid #3a1a1a", color: "#ff4d4d", padding: "4px 10px", borderRadius: 5, fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>DEL</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 10, fontSize: 10, color: "#4b5563", letterSpacing: "0.1em" }}>SHOWING {filtered.length} OF {products.length} PRODUCTS</div>
          </>
        )}

        {/* ====== SALES TAB ====== */}
        {activeTab === "sales" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "TOTAL REVENUE", value: fmt(totalSaleRevenue), accent: "#2dff8f" },
                { label: "TOTAL TRANSACTIONS", value: sales.length, accent: "#60a5fa" },
                { label: "GROSS PROFIT", value: fmt(totalProfit), accent: totalProfit >= 0 ? "#2dff8f" : "#ff4d4d" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 10, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.accent, opacity: 0.7 }} />
                  <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.15em", marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: s.accent }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
              <button onClick={openSale} style={{ background: "#0d3320", border: "1px solid #2dff8f", color: "#2dff8f", padding: "9px 18px", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>+ NEW SALE</button>
            </div>

            <div style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #1a1f25" }}>
                    {["DATE", "PRODUCT", "QTY", "UNIT PRICE", "TOTAL", "CUSTOMER", "NOTE"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 9, color: "#4b5563", letterSpacing: "0.15em", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sales.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "#4b5563", fontSize: 12 }}>No sales recorded yet. Click "+ NEW SALE" to add one.</td></tr>
                  ) : sales.map((s, i) => (
                    <tr key={s.id} style={{ borderBottom: "1px solid #12161b", background: i % 2 ? "#0b0e12" : "transparent" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#131820"}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 ? "#0b0e12" : "transparent"}>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#9ca3af" }}>{fmtDate(s.date)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 600, color: "#e8eaed" }}>{s.productName}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#e8eaed" }}>{s.qty}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#e8eaed" }}>{fmt(s.salePrice)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: "#2dff8f" }}>{fmt(s.total)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#9ca3af" }}>{s.customer}</td>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#6b7280" }}>{s.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ====== PURCHASES TAB ====== */}
        {activeTab === "purchases" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "TOTAL PURCHASE COST", value: fmt(totalPurchaseCost), accent: "#60a5fa" },
                { label: "TOTAL TRANSACTIONS", value: purchases.length, accent: "#ffb800" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 10, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.accent, opacity: 0.7 }} />
                  <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.15em", marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: s.accent }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
              <button onClick={openPurchase} style={{ background: "#001a3a", border: "1px solid #60a5fa", color: "#60a5fa", padding: "9px 18px", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>+ NEW PURCHASE</button>
            </div>

            <div style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #1a1f25" }}>
                    {["DATE", "PRODUCT", "QTY", "UNIT COST", "TOTAL", "SUPPLIER", "NOTE"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 9, color: "#4b5563", letterSpacing: "0.15em", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {purchases.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "#4b5563", fontSize: 12 }}>No purchases recorded yet. Click "+ NEW PURCHASE" to add one.</td></tr>
                  ) : purchases.map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #12161b", background: i % 2 ? "#0b0e12" : "transparent" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#131820"}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 ? "#0b0e12" : "transparent"}>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#9ca3af" }}>{fmtDate(p.date)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 600, color: "#e8eaed" }}>{p.productName}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#e8eaed" }}>{p.qty}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#e8eaed" }}>{fmt(p.costPrice)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>{fmt(p.total)}</td>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#9ca3af" }}>{p.supplier}</td>
                      <td style={{ padding: "12px 16px", fontSize: 11, color: "#6b7280" }}>{p.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* ====== PRODUCT MODAL ====== */}
      {showProdModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.82)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }} onClick={() => setShowProdModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0f1318", border: "1px solid #1a1f25", borderRadius: 16, padding: 32, width: 430, boxShadow: "0 24px 80px rgba(0,0,0,0.7)", animation: "slideIn 0.25s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{editProduct ? "EDIT PRODUCT" : "ADD PRODUCT"}</div>
                <div style={{ fontSize: 9, color: "#2dff8f", letterSpacing: "0.15em", marginTop: 2 }}>AYAMZ INVENTORY</div>
              </div>
              <button onClick={() => setShowProdModal(false)} style={{ background: "#1a1f25", border: "none", color: "#6b7280", width: 30, height: 30, borderRadius: 7, cursor: "pointer", fontSize: 15 }}>×</button>
            </div>
            {prodError && <div style={{ background: "#3a0000", border: "1px solid #ff4d4d", color: "#ff4d4d", padding: "8px 12px", borderRadius: 6, marginBottom: 14, fontSize: 11 }}>{prodError}</div>}
            {[
              { label: "PRODUCT NAME *", key: "name", type: "text", placeholder: "e.g. Wireless Keyboard" },
              { label: "QUANTITY *", key: "quantity", type: "number", placeholder: "0" },
              { label: "SALE PRICE (₹) *", key: "price", type: "number", placeholder: "0" },
              { label: "COST PRICE (₹)", key: "costPrice", type: "number", placeholder: "0" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{f.label}</label>
                <input type={f.type} value={prodForm[f.key]} placeholder={f.placeholder}
                  onChange={e => setProdForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => e.target.style.border = "1px solid #2dff8f"}
                  onBlur={e => e.target.style.border = "1px solid #1a1f25"} />
              </div>
            ))}
            <div style={{ marginBottom: 22 }}>
              <label style={labelStyle}>CATEGORY</label>
              <select value={prodForm.category} onChange={e => setProdForm(prev => ({ ...prev, category: e.target.value }))} style={inputStyle}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowProdModal(false)} style={{ flex: 1, background: "#1a1f25", border: "1px solid #2a2f35", color: "#9ca3af", padding: "10px", borderRadius: 8, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CANCEL</button>
              <button onClick={handleProdSubmit} style={{ flex: 2, background: "linear-gradient(135deg, #2dff8f, #00c96e)", border: "none", color: "#0a0c0f", padding: "10px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>{editProduct ? "SAVE CHANGES" : "ADD PRODUCT"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ====== SALE MODAL ====== */}
      {showSaleModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.82)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }} onClick={() => setShowSaleModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0f1318", border: "1px solid #1a3320", borderRadius: 16, padding: 32, width: 430, boxShadow: "0 24px 80px rgba(45,255,143,0.1)", animation: "slideIn 0.25s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>RECORD SALE</div>
                <div style={{ fontSize: 9, color: "#2dff8f", letterSpacing: "0.15em", marginTop: 2 }}>AYAMZ · SALES</div>
              </div>
              <button onClick={() => setShowSaleModal(false)} style={{ background: "#1a1f25", border: "none", color: "#6b7280", width: 30, height: 30, borderRadius: 7, cursor: "pointer", fontSize: 15 }}>×</button>
            </div>
            {saleError && <div style={{ background: "#3a0000", border: "1px solid #ff4d4d", color: "#ff4d4d", padding: "8px 12px", borderRadius: 6, marginBottom: 14, fontSize: 11 }}>{saleError}</div>}
            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>PRODUCT *</label>
              <select value={saleForm.productId} onChange={e => {
                const p = products.find(pr => pr.id === Number(e.target.value));
                setSaleForm(prev => ({ ...prev, productId: e.target.value, salePrice: p ? p.price : "" }));
              }} style={inputStyle}>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>)}
              </select>
            </div>
            {[
              { label: "QUANTITY *", key: "qty", type: "number", placeholder: "0" },
              { label: "SALE PRICE PER UNIT (₹) *", key: "salePrice", type: "number", placeholder: "0" },
              { label: "CUSTOMER NAME", key: "customer", type: "text", placeholder: "Walk-in" },
              { label: "NOTE", key: "note", type: "text", placeholder: "Optional" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{f.label}</label>
                <input type={f.type} value={saleForm[f.key]} placeholder={f.placeholder}
                  onChange={e => setSaleForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => e.target.style.border = "1px solid #2dff8f"}
                  onBlur={e => e.target.style.border = "1px solid #1a1f25"} />
              </div>
            ))}
            {saleForm.qty && saleForm.salePrice && (
              <div style={{ background: "#0d3320", border: "1px solid #1a3320", borderRadius: 8, padding: "10px 14px", marginBottom: 18, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "#6b7280" }}>TOTAL AMOUNT</span>
                <span style={{ color: "#2dff8f", fontWeight: 700, fontSize: 15 }}>{fmt(Number(saleForm.qty) * Number(saleForm.salePrice))}</span>
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowSaleModal(false)} style={{ flex: 1, background: "#1a1f25", border: "1px solid #2a2f35", color: "#9ca3af", padding: "10px", borderRadius: 8, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CANCEL</button>
              <button onClick={handleSaleSubmit} style={{ flex: 2, background: "linear-gradient(135deg, #2dff8f, #00c96e)", border: "none", color: "#0a0c0f", padding: "10px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CONFIRM SALE</button>
            </div>
          </div>
        </div>
      )}

      {/* ====== PURCHASE MODAL ====== */}
      {showPurchaseModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.82)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }} onClick={() => setShowPurchaseModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0f1318", border: "1px solid #001a3a", borderRadius: 16, padding: 32, width: 430, boxShadow: "0 24px 80px rgba(96,165,250,0.1)", animation: "slideIn 0.25s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>RECORD PURCHASE</div>
                <div style={{ fontSize: 9, color: "#60a5fa", letterSpacing: "0.15em", marginTop: 2 }}>AYAMZ · PURCHASES</div>
              </div>
              <button onClick={() => setShowPurchaseModal(false)} style={{ background: "#1a1f25", border: "none", color: "#6b7280", width: 30, height: 30, borderRadius: 7, cursor: "pointer", fontSize: 15 }}>×</button>
            </div>
            {purchaseError && <div style={{ background: "#3a0000", border: "1px solid #ff4d4d", color: "#ff4d4d", padding: "8px 12px", borderRadius: 6, marginBottom: 14, fontSize: 11 }}>{purchaseError}</div>}
            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>PRODUCT *</label>
              <select value={purchaseForm.productId} onChange={e => {
                const p = products.find(pr => pr.id === Number(e.target.value));
                setPurchaseForm(prev => ({ ...prev, productId: e.target.value, costPrice: p ? p.costPrice || "" : "" }));
              }} style={inputStyle}>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>)}
              </select>
            </div>
            {[
              { label: "QUANTITY *", key: "qty", type: "number", placeholder: "0" },
              { label: "COST PRICE PER UNIT (₹) *", key: "costPrice", type: "number", placeholder: "0" },
              { label: "SUPPLIER NAME", key: "supplier", type: "text", placeholder: "Supplier" },
              { label: "NOTE", key: "note", type: "text", placeholder: "Optional" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{f.label}</label>
                <input type={f.type} value={purchaseForm[f.key]} placeholder={f.placeholder}
                  onChange={e => setPurchaseForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => e.target.style.border = "1px solid #60a5fa"}
                  onBlur={e => e.target.style.border = "1px solid #1a1f25"} />
              </div>
            ))}
            {purchaseForm.qty && purchaseForm.costPrice && (
              <div style={{ background: "#001a3a", border: "1px solid #001e44", borderRadius: 8, padding: "10px 14px", marginBottom: 18, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "#6b7280" }}>TOTAL COST</span>
                <span style={{ color: "#60a5fa", fontWeight: 700, fontSize: 15 }}>{fmt(Number(purchaseForm.qty) * Number(purchaseForm.costPrice))}</span>
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowPurchaseModal(false)} style={{ flex: 1, background: "#1a1f25", border: "1px solid #2a2f35", color: "#9ca3af", padding: "10px", borderRadius: 8, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CANCEL</button>
              <button onClick={handlePurchaseSubmit} style={{ flex: 2, background: "linear-gradient(135deg, #60a5fa, #2563eb)", border: "none", color: "#fff", padding: "10px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CONFIRM PURCHASE</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>
          <div style={{ background: "#0f1318", border: "1px solid #3a1a1a", borderRadius: 16, padding: 32, width: 340, textAlign: "center", boxShadow: "0 24px 80px rgba(255,77,77,0.15)" }}>
            <div style={{ fontSize: 30, marginBottom: 10 }}>⚠</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 6 }}>DELETE PRODUCT?</div>
            <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 22 }}>This cannot be undone.</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, background: "#1a1f25", border: "1px solid #2a2f35", color: "#9ca3af", padding: "10px", borderRadius: 8, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>CANCEL</button>
              <button onClick={handleDelete} style={{ flex: 1, background: "#3a0000", border: "1px solid #ff4d4d", color: "#ff4d4d", padding: "10px", borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace", cursor: "pointer" }}>DELETE</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&display=swap');
        @keyframes slideIn { from { opacity:0; transform:translateY(-12px);} to {opacity:1; transform:translateY(0);} }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        select option { background: #0f1318; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: #0a0c0f; } ::-webkit-scrollbar-thumb { background: #1a1f25; border-radius: 3px; }
      `}</style>
    </div>
  );
}