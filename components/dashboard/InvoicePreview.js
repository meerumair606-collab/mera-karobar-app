"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import Modal from "@/components/dashboard/Modal";

const DEFAULT_SETTINGS = {
  businessName: "Karrobar Business",
  businessAddress: "",
  phone: "",
  email: "",
  currency: "PKR",
};

const CURRENCIES = ["PKR", "USD", "EUR", "GBP"];

function formatCurrency(value, currency) {
  const safeCurrency = CURRENCIES.includes(currency) ? currency : "PKR";
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: safeCurrency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function InvoicePreview({ invoice, onClose }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsError, setSettingsError] = useState("");

  useEffect(() => {
    if (!invoice) return undefined;

    let active = true;
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to load business details");
        }
        if (active) {
          setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
          setSettingsError("");
        }
      } catch (error) {
        if (active) setSettingsError(error.message);
      }
    };

    loadSettings();
    return () => { active = false; };
  }, [invoice]);

  if (!invoice) return null;

  const isSupplierInvoice = invoice.kind === "supplier";
  const issuer = isSupplierInvoice ? invoice.party : settings;
  const recipient = isSupplierInvoice ? settings : invoice.party;
  const items = invoice.items || [];

  return (
    <Modal isOpen={!!invoice} onClose={onClose} title={invoice.title}>
      <div className="invoice-screen-controls mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>
      {settingsError && (
        <p className="invoice-screen-controls mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Business details could not be loaded: {settingsError}. The default business name will be used.
        </p>
      )}
      <article className="invoice-print-area rounded-lg border border-gray-200 bg-white p-6 text-gray-900">
        <header className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-5 sm:flex-row">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              {isSupplierInvoice ? "Supplier invoice" : invoice.copy}
            </p>
            <h1 className="mt-1 text-2xl font-bold">{invoice.title}</h1>
            <p className="mt-2 text-sm text-gray-600">Invoice #: {invoice.invoiceNumber}</p>
            <p className="text-sm text-gray-600">Date: {formatDate(invoice.createdAt)}</p>
          </div>
          <div className="sm:text-right">
            <h2 className="text-lg font-bold">{issuer?.businessName || issuer?.name || "—"}</h2>
            {issuer?.businessAddress && <p className="text-sm text-gray-600">{issuer.businessAddress}</p>}
            {issuer?.address && !issuer?.businessAddress && <p className="text-sm text-gray-600">{issuer.address}</p>}
            {issuer?.contactPerson && <p className="text-sm text-gray-600">Contact: {issuer.contactPerson}</p>}
            {issuer?.phone && <p className="text-sm text-gray-600">{issuer.phone}</p>}
            {issuer?.email && <p className="text-sm text-gray-600">{issuer.email}</p>}
          </div>
        </header>

        <section className="my-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {isSupplierInvoice ? "Purchased by" : "Buyer"}
            </p>
            <p className="mt-1 font-medium">{recipient?.businessName || recipient?.name || "—"}</p>
            {recipient?.businessAddress && <p className="text-sm text-gray-600">{recipient.businessAddress}</p>}
            {recipient?.address && !recipient?.businessAddress && <p className="text-sm text-gray-600">{recipient.address}</p>}
            {recipient?.contactPerson && <p className="text-sm text-gray-600">Contact: {recipient.contactPerson}</p>}
            {recipient?.phone && <p className="text-sm text-gray-600">{recipient.phone}</p>}
            {recipient?.email && <p className="text-sm text-gray-600">{recipient.email}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Payment</p>
            <p className="mt-1 text-sm">Method: {invoice.paymentMethod || "—"}</p>
            <p className="text-sm">Status: {invoice.status || "pending"}</p>
          </div>
        </section>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-y border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <th className="px-3 py-2">Item</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Unit price</th>
                <th className="px-3 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={`${item.productId || item.sku || item.productName || "item"}-${index}`} className="border-b border-gray-100">
                  <td className="px-3 py-3">{item.productName || "Item"}</td>
                  <td className="px-3 py-3 text-right">{Number(item.quantity) || 0}</td>
                  <td className="px-3 py-3 text-right">{formatCurrency(item.price, settings.currency)}</td>
                  <td className="px-3 py-3 text-right">
                    {formatCurrency(item.total ?? (Number(item.price) || 0) * (Number(item.quantity) || 0), settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="ml-auto mt-5 w-full space-y-2 sm:max-w-xs">
          <div className="flex justify-between gap-4 text-sm">
            <span>Subtotal</span>
            <span>{formatCurrency(invoice.subtotal, settings.currency)}</span>
          </div>
          {!!Number(invoice.discount) && (
            <div className="flex justify-between gap-4 text-sm">
              <span>Discount</span>
              <span>-{formatCurrency(invoice.discount, settings.currency)}</span>
            </div>
          )}
          {!!Number(invoice.tax) && (
            <div className="flex justify-between gap-4 text-sm">
              <span>Tax</span>
              <span>{formatCurrency(invoice.tax, settings.currency)}</span>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-gray-200 pt-2 font-bold">
            <span>Total</span>
            <span>{formatCurrency(invoice.grandTotal, settings.currency)}</span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span>Paid</span>
            <span>{formatCurrency(invoice.paidAmount, settings.currency)}</span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span>Balance due</span>
            <span>{formatCurrency(invoice.remainingBalance, settings.currency)}</span>
          </div>
        </section>

        {invoice.notes && (
          <p className="mt-6 border-t border-gray-200 pt-4 text-sm text-gray-600">
            <span className="font-medium text-gray-800">Notes: </span>{invoice.notes}
          </p>
        )}
      </article>
    </Modal>
  );
}
