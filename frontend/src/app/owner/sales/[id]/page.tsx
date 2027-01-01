"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface InvoiceData {
  shop: { shopName: string; address: string; phone: string; email: string; gstin: string };
  sale: {
    invoiceNumber: string;
    createdAt: string;
    customerSnapshot: { name: string; phone: string; email: string };
    items: { name: string; variantSku: string; qty: number; unitPrice: number; lineTotal: number }[];
    subtotal: number;
    discountTotal: number;
    taxRate: number;
    taxAmount: number;
    grandTotal: number;
    paymentMethod: string;
    paymentStatus: string;
  };
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<InvoiceData | null>(null);

  useEffect(() => {
    apiFetch<{ data: InvoiceData }>(`/sales/${id}/invoice`).then((r) => setData(r.data)).catch(() => {});
  }, [id]);

  return (
    <OwnerLayout title="Invoice">
      {!data ? (
        <p className="text-sm text-[#4B5563]">Loading invoice...</p>
      ) : (
        <div className="print-only-invoice mx-auto max-w-3xl rounded-xl border border-outline-variant bg-white p-8 shadow-sm">
          <div className="flex items-start justify-between border-b border-outline-variant pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-primary">{data.shop.shopName}</h2>
              {data.shop.address && <p className="text-xs text-[#4B5563]">{data.shop.address}</p>}
              {data.shop.gstin && <p className="font-mono text-xs text-[#4B5563]">GSTIN: {data.shop.gstin}</p>}
            </div>
            <div className="text-right">
              <p className="font-mono text-sm font-bold text-primary">{data.sale.invoiceNumber}</p>
              <p className="text-xs text-[#4B5563]">{new Date(data.sale.createdAt).toLocaleString("en-IN")}</p>
            </div>
          </div>

          <div className="my-4 text-sm">
            <p><strong>Customer:</strong> {data.sale.customerSnapshot.name}</p>
            <p className="text-xs uppercase text-[#4B5563]">Payment: {data.sale.paymentMethod} • {data.sale.paymentStatus}</p>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="border-y border-outline-variant text-xs font-bold uppercase text-[#4B5563]">
              <tr><th className="py-2">Item</th><th className="py-2">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {data.sale.items.map((it, i) => (
                <tr key={i}>
                  <td className="py-2">{it.name} <span className="font-mono text-xs text-[#4B5563]">({it.variantSku})</span></td>
                  <td className="py-2 font-mono">{it.qty}</td>
                  <td className="py-2 text-right font-mono">₹{it.unitPrice}</td>
                  <td className="py-2 text-right font-mono font-bold">₹{it.lineTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 space-y-1 border-t border-outline-variant pt-4 text-right font-mono text-sm">
            <p>Subtotal: ₹{data.sale.subtotal}</p>
            {data.sale.discountTotal > 0 && <p>Discount: -₹{data.sale.discountTotal}</p>}
            {data.sale.taxAmount > 0 && <p>Tax ({data.sale.taxRate}%): ₹{data.sale.taxAmount}</p>}
            <p className="text-lg font-bold text-primary">Grand Total: ₹{data.sale.grandTotal}</p>
          </div>

          <div className="mt-6 flex justify-end print:hidden">
            <button onClick={() => window.print()} className="rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white">Print Invoice</button>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
