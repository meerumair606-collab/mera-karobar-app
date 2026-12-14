"use client";
import { useState, useEffect } from "react";
import { Search, X, Plus, Minus, Printer, History, LogOut, ShoppingCart, Trash2, User, Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function POSPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [paid, setPaid] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [lastCompletedSale, setLastCompletedSale] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [receiptData, setReceiptData] = useState(null);
  const [now, setNow] = useState(null);

  const load = async () => {
    const [p, c, cust] = await Promise.all([
      fetch("/api/products").then(r => r.json()),
      fetch("/api/categories").then(r => r.json()),
      fetch("/api/customers").then(r => r.json()),
    ]);
    if (p.success) setProducts(p.products);
    if (c.success) setCategories(c.categories || []);
    if (cust.success) setCustomers(cust.customers);
  };

  useEffect(() => { load(); setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  const filtered = products.filter(p =>
    (category === "" || p.category === category) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku || "").toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (product) => {
    if (product.currentStock <= 0) return;
    setCart(prev => {
      const existing = prev.find(i => i.productId === product._id);
      if (existing) {
        if (existing.quantity >= product.currentStock) return prev;
        return prev.map(i => i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId: product._id, name: product.name, price: product.sellingPrice, quantity: 1, max: product.currentStock, image: product.imageUrl }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i.productId !== id) return i;
      const newQty = i.quantity + delta;
      if (newQty < 1 || newQty > i.max) return i;
      return { ...i, quantity: newQty };
    }));
  };

  const removeItem = (id) => setCart(prev => prev.filter(i => i.productId !== id));
  const clearCart = () => setCart([]);

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  useEffect(() => { if (paymentMethod !== "cash" && total > 0) setPaid(String(total)); }, [paymentMethod, total]);
  const paidNum = Number(paid) || 0;
  const change = paidNum > total ? paidNum - total : 0;
  const canPay = cart.length > 0 && paidNum >= total;
  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

  const completeSale = async () => {
    if (!canPay) return;
    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customerId || null,
        customerName: customers.find(c => c._id === customerId)?.name || "Walk-in Customer",
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
        paidAmount: paidNum,
        paymentMethod,
      }),
    });
    const data = await res.json();
    if (!data.success) { alert(data.message || "Sale failed"); return; }
    const newReceipt = {
      shopName: "KARROBAR STORE",
      shopAddress: "Main Market, Karachi",
      shopPhone: "0300-0000000",
      invoiceNumber: `INV-${Date.now()}`,
      date: new Date().toLocaleString(),
      customerName: customers.find(c => c._id === customerId)?.name || "Walk-in Customer",
      paymentMethod,
      items: cart.map(i => ({ name: i.name, qty: i.quantity, price: i.price, subtotal: i.price * i.quantity })),
      total,
      amountPaid: paidNum,
      change,
    };
    setReceiptData(newReceipt);
    setTimeout(() => window.print(), 300);
    setTimeout(() => {
      setCart([]); setPaid(""); setCustomerId(""); setSearch(""); setCategory(""); setPaymentMethod("cash"); setReceiptData(null); load();
    }, 1000);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login"); router.refresh();
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/30">K</div>
          <span className="font-bold text-lg text-slate-900">Karrobar POS</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock className="w-4 h-4" /> {now ? `${now.toLocaleTimeString()} · ${now.toLocaleDateString()}` : ""}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/sales" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition">
            <History className="w-4 h-4" /> Sales History
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 transition">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Filter bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button onClick={() => setCategory("")} className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${category === "" ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>All</button>
        </div>
        <div className="relative flex-1 max-w-sm ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
        </div>
        <button onClick={() => { setSearch(""); setCategory(""); }} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium text-slate-700">Clear</button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Products grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map(p => {
              const stock = p.currentStock || 0;
              const stockColor = stock === 0 ? "bg-rose-500" : stock <= (p.minStock || 5) ? "bg-amber-500" : "bg-emerald-500";
              return (
                <button key={p._id} onClick={() => addToCart(p)} disabled={stock <= 0} className="group bg-white rounded-xl border border-slate-200 p-3 text-left shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed">
                  <div className="relative">
                    {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-32 object-cover rounded-lg" /> : <div className="w-full h-32 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-xs">No Image</div>}
                    <span className={`absolute top-2 right-2 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full ${stockColor}`}>{stock === 0 ? "Out of Stock" : `${stock} in stock`}</span>
                  </div>
                  <p className="font-semibold text-slate-900 text-sm mt-2 line-clamp-2">{p.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{p.category}</p>
                  <p className="font-bold text-indigo-600 mt-1">₨{Number(p.sellingPrice).toLocaleString()}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart panel */}
        <div className="w-[400px] bg-white border-l border-slate-200 flex flex-col h-full shadow-xl">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-slate-900">Current Order</h2>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2 py-0.5 rounded-full">{itemCount}</span>
            </div>
            {cart.length > 0 && <button onClick={clearCart} className="text-xs text-rose-600 hover:text-rose-700 font-medium">Clear Cart</button>}
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <ShoppingCart className="w-12 h-12 mb-2 opacity-30" />
                <p className="text-sm">Cart is empty</p>
              </div>
            ) : cart.map(i => (
              <div key={i.productId} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                {i.image ? <img src={i.image} alt={i.name} className="w-10 h-10 object-cover rounded-lg" /> : <div className="w-10 h-10 bg-slate-200 rounded-lg" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{i.name}</p>
                  <p className="text-xs text-slate-500">₨{i.price} × {i.quantity}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(i.productId, -1)} className="w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold"><Minus className="w-3 h-3 stroke-[2.5]" /></button>
                  <span className="w-6 text-center text-sm font-bold text-slate-900 px-2">{i.quantity}</span>
                  <button onClick={() => updateQty(i.productId, 1)} className="w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 font-bold"><Plus className="w-3 h-3 stroke-[2.5]" /></button>
                  <button onClick={() => removeItem(i.productId)} className="w-7 h-7 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-600 flex items-center justify-center ml-1"><Trash2 className="w-3 h-3" /></button>
                </div>
                <div className="text-sm font-bold text-slate-900 w-16 text-right">₨{(i.price * i.quantity).toLocaleString()}</div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="">Walk-in Customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">Total Payable</span>
              <span className="text-2xl font-bold text-slate-900">₨{total.toLocaleString()}</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {["cash","card","easypaisa","jazzcash"].map(m => (
                <button key={m} onClick={() => setPaymentMethod(m)} className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition ${paymentMethod === m ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{m}</button>
              ))}
            </div>
            <input type="number" value={paid} onChange={e => setPaid(e.target.value)} placeholder="Amount Paid" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
            <div className={`flex justify-between items-center px-3 py-2 rounded-xl ${change > 0 ? "bg-emerald-50 border border-emerald-200" : "bg-slate-100"}`}>
              <span className="text-slate-600 font-medium">Change to Return</span>
              <span className={`text-lg font-bold ${change > 0 ? "text-emerald-600" : "text-slate-400"}`}>₨{change.toLocaleString()}</span>
            </div>
            <button onClick={completeSale} disabled={!canPay} className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold rounded-xl shadow-lg shadow-indigo-500/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition">
              <Printer className="w-5 h-5" /> Complete Sale & Print
            </button>
          </div>
        </div>
      </div>

      {receiptData && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="font-bold text-lg mb-4">Receipt Preview</h3>
            <div id="thermal-receipt" className="font-mono text-xs border border-dashed border-slate-300 p-4 rounded-lg text-black">
              <div className="text-center font-bold text-lg mb-1">{receiptData.shopName}</div>
              <div className="text-center text-[10px] mb-1">{receiptData.shopAddress}</div>
              <div className="text-center text-[10px] mb-2">{receiptData.shopPhone}</div>
              <div className="border-t border-b border-dashed py-2 mb-2 text-[10px]">
                <div>Invoice #: {receiptData.invoiceNumber}</div>
                <div>Date: {receiptData.date}</div>
                <div>Customer: {receiptData.customerName}</div>
                <div>Payment: {receiptData.paymentMethod}</div>
              </div>
              <div className="border-b border-dashed py-2 mb-2">
                <div className="flex font-bold text-[10px] mb-1"><span className="flex-1">Item</span><span className="w-8 text-center">Qty</span><span className="w-12 text-right">Price</span><span className="w-12 text-right">Total</span></div>
                {receiptData.items.map((it, i) => (
                  <div key={i} className="flex text-[10px]"><span className="flex-1 truncate">{it.name}</span><span className="w-8 text-center">{it.qty}</span><span className="w-12 text-right">{it.price}</span><span className="w-12 text-right">{it.subtotal}</span></div>
                ))}
              </div>
              <div className="text-right space-y-1 mb-2">
                <div className="flex justify-between font-bold"><span>Grand Total</span><span>₨{receiptData.total}</span></div>
                <div className="flex justify-between"><span>Amount Paid</span><span>₨{receiptData.amountPaid}</span></div>
                <div className="flex justify-between"><span>Change</span><span>₨{receiptData.change}</span></div>
              </div>
              <div className="text-center mt-4 text-[10px]">Thank you for shopping with us!</div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => window.print()} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium">Print Again</button>
              <button onClick={() => setReceiptData(null)} className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium">Close / Next Sale</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
