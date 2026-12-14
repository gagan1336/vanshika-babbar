'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Printer } from 'lucide-react'
import { ATELIER_REQUEST_STATUSES, PAYMENT_STATUSES } from '@/lib/brand-config'
import { openPrintableRequestDocument } from '@/lib/invoice-print'
import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
  AtelierOrderRecord,
  SavedDesignRecord,
  SignatureLook,
} from '@/lib/atelier-types'
import type { RackLook } from '@/lib/rack-types'
import type { UserRole } from '@/lib/auth'

export function AdminAtelierPanel({ role }: { role: UserRole }) {
  const [subTab, setSubTab] = useState<'designs' | 'rack' | 'fabrics' | 'garments' | 'options'>('designs')
  const [rackLooks, setRackLooks] = useState<RackLook[]>([])
  const [garments, setGarments] = useState<AtelierGarment[]>([])
  const [fabrics, setFabrics] = useState<AtelierFabric[]>([])
  const [options, setOptions] = useState<AtelierOption[]>([])
  const [looks, setLooks] = useState<SignatureLook[]>([])
  const [designs, setDesigns] = useState<SavedDesignRecord[]>([])
  const [orders, setOrders] = useState<AtelierOrderRecord[]>([])
  const [savingOrderCode, setSavingOrderCode] = useState<string | null>(null)
  const [events, setEvents] = useState<Record<string, number>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [cfgRes, desRes, ordRes, evtRes, rackRes] = await Promise.all([
        fetch('/api/atelier/config?all=1', { cache: 'no-store' }),
        fetch('/api/designs', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/events', { cache: 'no-store' }),
        fetch('/api/rack?all=1', { cache: 'no-store' }),
      ])
      if (rackRes.ok) {
        const rData = await rackRes.json()
        setRackLooks(rData.looks || [])
      }
      if (cfgRes.ok) {
        const cfg = await cfgRes.json()
        setGarments(cfg.garments || [])
        setFabrics(cfg.fabrics || [])
        setOptions(cfg.options || [])
        setLooks(cfg.signatureLooks || [])
      }
      if (desRes.ok) {
        const d = await desRes.json()
        setDesigns(d.designs || [])
      }
      if (ordRes.ok) {
        const o = await ordRes.json()
        setOrders(o.orders || [])
      }
      if (evtRes.ok) {
        const e = await evtRes.json()
        setEvents(e.counts || {})
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const patchCms = async (payload: Record<string, unknown>, label: string) => {
    setNotice(null)
    const res = await fetch('/api/atelier/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    if (!res.ok) {
      setNotice(data.error || 'Update failed.')
      return
    }
    setGarments(data.garments || [])
    setFabrics(data.fabrics || [])
    setOptions(data.options || [])
    setLooks(data.signatureLooks || [])
    setNotice(`Saved CMS update: ${label}`)
  }

  const printCustomSuitInvoice = (ord: AtelierOrderRecord) => {
    const gName = garments.find((g) => g.code === ord.design.garment)?.name || ord.design.garment
    const fName = fabrics.find((f) => f.id === ord.design.fabricId)?.name || ord.design.fabricId
    const totalDisp =
      ord.currency === 'AED'
        ? `AED ${ord.totalAed.toLocaleString('en-US')}`
        : `₹${ord.totalInr.toLocaleString('en-IN')}`
    openPrintableRequestDocument({
      mode: 'invoice',
      requestId: ord.orderCode,
      invoiceNumber: ord.invoiceNumber,
      leadCode: ord.leadCode,
      designCode: ord.designCode,
      categoryLabel: `Custom Suit Commission (${ord.orderType})`,
      createdAt: ord.createdAt,
      issuedAt: ord.invoiceIssuedAt,
      status: ord.status,
      paymentStatus: ord.verifiedPaymentStatus,
      location: ord.location,
      customerName: ord.clientName,
      customerPhone: ord.clientPhone,
      customerEmail: ord.clientEmail,
      items: [
        {
          title: `${gName} — ${fName}`,
          detail: `Cut: ${ord.design.style.breasted} · ${ord.design.style.buttons} · ${ord.design.style.lapelType} (${ord.design.style.lapelWidth}) · Fit: ${ord.fitMethod} · Lining: ${ord.design.lining.style}`,
          qty: 1,
          amountText: totalDisp,
        },
      ],
      totalDisplay: totalDisp,
      notes: ord.notes,
    })
  }

  const handleSaveCustomOrder = async (ord: AtelierOrderRecord, issueInvoice = false) => {
    if (role !== 'admin') return
    setSavingOrderCode(ord.orderCode)
    setNotice(null)
    try {
      const res = await fetch(`/api/orders/${ord.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: ord.orderCode,
          status: ord.status,
          verifiedPaymentStatus: ord.verifiedPaymentStatus,
          invoiceNumber: ord.invoiceNumber,
          notes: ord.notes,
          issueInvoice,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setNotice(data.error || 'Unable to update custom suit request.')
        return
      }
      const next = (data.order || ord) as AtelierOrderRecord
      setOrders((prev) => prev.map((o) => (o.orderCode === ord.orderCode ? next : o)))
      setNotice(
        issueInvoice && next.invoiceNumber
          ? `Issued Invoice ${next.invoiceNumber} for Custom Suit Request ${next.orderCode}.`
          : `Updated custom suit request ${next.orderCode}.`
      )
      if (issueInvoice) {
        printCustomSuitInvoice(next)
      }
    } finally {
      setSavingOrderCode(null)
    }
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Conversion Funnel Events */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="border border-chocolate/12 bg-alabaster p-4">
          <div className="text-[9px] uppercase tracking-luxe text-taupe">Started Designing</div>
          <div className="mt-1 font-serif text-3xl text-chocolate">
            {events.start_designing || 0}
          </div>
        </div>
        <div className="border border-chocolate/12 bg-alabaster p-4">
          <div className="text-[9px] uppercase tracking-luxe text-taupe">Completed Design</div>
          <div className="mt-1 font-serif text-3xl text-chocolate">
            {events.completed_design || 0}
          </div>
        </div>
        <div className="border border-chocolate/12 bg-alabaster p-4">
          <div className="text-[9px] uppercase tracking-luxe text-taupe">Booked Fitting</div>
          <div className="mt-1 font-serif text-3xl text-chocolate">
            {events.booked_fitting || 0}
          </div>
        </div>
        <div className="border border-chocolate/12 bg-alabaster p-4">
          <div className="text-[9px] uppercase tracking-luxe text-taupe">Saved Designs</div>
          <div className="mt-1 font-serif text-3xl text-chocolate">{designs.length}</div>
        </div>
        <div className="border border-chocolate/12 bg-alabaster p-4">
          <div className="text-[9px] uppercase tracking-luxe text-taupe">Orders / Quotes</div>
          <div className="mt-1 font-serif text-3xl text-chocolate">{orders.length}</div>
        </div>
      </div>

      {/* Try the Look & Rack Funnel Events */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-9">
        {[
          { key: 'look_focused', label: 'Look Focused' },
          { key: 'look_selected', label: 'Look Selected' },
          { key: 'hotspot_opened', label: 'Hotspot Opened' },
          { key: 'piece_added', label: 'Piece Added' },
          { key: 'full_look_added', label: 'Full Look Added' },
          { key: 'bag_opened', label: 'Bag Opened' },
          { key: 'shortlist_downloaded', label: 'Shortlist PDF' },
          { key: 'fitting_clicked', label: 'Fitting Clicked' },
          { key: 'checkout_started', label: 'Checkout Started' },
        ].map((ev) => (
          <div key={ev.key} className="border border-chocolate/10 bg-beige/45 p-3">
            <div className="text-[8px] uppercase tracking-wider text-taupe">{ev.label}</div>
            <div className="mt-1 font-serif text-2xl text-chocolate">
              {events[ev.key] || 0}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-chocolate/12 pb-4">
        {(
          [
            { id: 'designs', label: 'Saved Designs & Orders' },
            { id: 'rack', label: `The Rack Looks (${rackLooks.length})` },
            { id: 'fabrics', label: `Fabrics CMS (${fabrics.length})` },
            { id: 'garments', label: `Garments & Signature Looks` },
            { id: 'options', label: `Options & Toggles (${options.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`border px-4 py-2 text-[10px] uppercase tracking-luxe ${
              subTab === t.id
                ? 'border-chocolate bg-chocolate text-ivory'
                : 'border-chocolate/20 bg-alabaster text-chocolate hover:border-gold'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="border border-gold/40 bg-beige/70 px-4 py-3 text-[12px] text-chocolate">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="border border-chocolate/12 bg-alabaster p-8 text-center text-[13px] text-taupe">
          Loading Custom Suits CMS...
        </div>
      ) : subTab === 'designs' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Custom Suit Requests — Confirmation Call & Invoice */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-light text-chocolate">
              Custom Suit Requests ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <div className="border border-chocolate/12 bg-alabaster p-6 text-[13px] text-taupe">
                No custom suit requests yet.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderCode}
                  className="space-y-3 border border-chocolate/12 bg-alabaster p-4"
                >
                  <div className="flex gap-4">
                    <div
                      className="h-28 w-20 shrink-0 overflow-hidden border border-chocolate/15 bg-chocolate-deep [&>svg]:h-full [&>svg]:w-full"
                      dangerouslySetInnerHTML={{ __html: ord.snapshotSvg }}
                    />
                    <div className="flex-1 text-[12px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-chocolate">
                          {ord.orderCode} · {ord.orderType}
                        </span>
                        <div className="flex items-center gap-2">
                          {ord.invoiceNumber && (
                            <span className="border border-gold bg-gold/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-chocolate">
                              {ord.invoiceNumber}
                            </span>
                          )}
                          <span className="text-[10px] uppercase tracking-wider text-gold">
                            {ord.location}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-chocolate">
                        {ord.clientName} · {ord.clientPhone} · {ord.clientEmail}
                      </p>
                      <p className="text-taupe">
                        ₹{ord.totalInr.toLocaleString('en-IN')} / AED{' '}
                        {ord.totalAed.toLocaleString('en-US')} · Fit: {ord.fitMethod}
                      </p>
                      {ord.designCode && (
                        <Link
                          href={`/design/${ord.designCode}`}
                          className="mt-1.5 inline-block text-[10px] uppercase tracking-wider text-gold underline"
                        >
                          Open Design {ord.designCode} →
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 border-t border-chocolate/10 pt-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Call / Tailoring Status
                      </label>
                      <select
                        disabled={role !== 'admin'}
                        value={ord.status}
                        onChange={(e) => {
                          const val = e.target.value
                          setOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === ord.orderCode ? { ...o, status: val } : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/20 bg-alabaster py-1 text-[11px] text-chocolate disabled:opacity-60"
                      >
                        {ATELIER_REQUEST_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Invoice Settlement
                      </label>
                      <select
                        disabled={role !== 'admin'}
                        value={ord.verifiedPaymentStatus}
                        onChange={(e) => {
                          const val = e.target.value
                          setOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === ord.orderCode
                                ? { ...o, verifiedPaymentStatus: val }
                                : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/20 bg-alabaster py-1 text-[11px] text-chocolate disabled:opacity-60"
                      >
                        {PAYMENT_STATUSES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Confirmation Call / Invoice Notes
                      </label>
                      <input
                        disabled={role !== 'admin'}
                        type="text"
                        value={ord.notes}
                        placeholder="Called client, fitting date scheduled..."
                        onChange={(e) => {
                          const val = e.target.value
                          setOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === ord.orderCode ? { ...o, notes: val } : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/20 bg-transparent py-1 text-[11px] text-chocolate disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {role === 'admin' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={savingOrderCode === ord.orderCode}
                        onClick={() => handleSaveCustomOrder(ord, false)}
                        className="border border-chocolate bg-chocolate px-3.5 py-1.5 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                      >
                        {savingOrderCode === ord.orderCode ? 'Saving...' : 'Save Status'}
                      </button>
                      <button
                        type="button"
                        disabled={savingOrderCode === ord.orderCode}
                        onClick={() => handleSaveCustomOrder(ord, true)}
                        className="inline-flex items-center gap-1.5 border border-gold bg-gold/15 px-3.5 py-1.5 text-[10px] uppercase tracking-luxe text-chocolate hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                      >
                        <Printer className="h-3 w-3" />
                        <span>Issue &amp; Print Invoice</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Saved Designs */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-light text-chocolate">
              Saved Client Designs
            </h3>
            {designs.length === 0 ? (
              <div className="border border-chocolate/12 bg-alabaster p-6 text-[13px] text-taupe">
                No saved designs yet.
              </div>
            ) : (
              designs.map((d) => (
                <div
                  key={d.designCode}
                  className="flex gap-4 border border-chocolate/12 bg-alabaster p-4"
                >
                  <div
                    className="h-28 w-20 shrink-0 overflow-hidden border border-chocolate/15 bg-chocolate-deep [&>svg]:h-full [&>svg]:w-full"
                    dangerouslySetInnerHTML={{ __html: d.snapshotSvg }}
                  />
                  <div className="flex-1 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-chocolate">{d.designCode}</span>
                      <span className="text-taupe">
                        {new Date(d.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-lg text-chocolate">{d.title}</p>
                    <p className="text-taupe">
                      ₹{d.priceInr.toLocaleString('en-IN')} / AED{' '}
                      {d.priceAed.toLocaleString('en-US')}
                    </p>
                    <Link
                      href={`/design/${d.designCode}`}
                      className="mt-2 inline-block text-[10px] uppercase tracking-wider text-gold underline"
                    >
                      Inspect in Custom Suits →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : subTab === 'rack' ? (
        <div className="space-y-3">
          <p className="text-[12px] text-taupe">
            Reorder, toggle active/featured status, or update Vanshika&apos;s personal styling note for any suit on the homepage Rack.
          </p>
          {rackLooks.map((look) => (
            <div
              key={look.id}
              className="grid grid-cols-1 items-center gap-3 border border-chocolate/12 bg-alabaster p-4 lg:grid-cols-12"
            >
              <div className="flex items-center gap-3 lg:col-span-4">
                <img
                  src={look.imageUrl}
                  alt={look.name}
                  className="h-14 w-11 shrink-0 border border-chocolate/15 object-cover"
                />
                <div>
                  <input
                    disabled={role !== 'admin'}
                    type="text"
                    value={look.name}
                    onChange={(e) => {
                      const val = e.target.value
                      setRackLooks((prev) =>
                        prev.map((x) => (x.id === look.id ? { ...x, name: val } : x))
                      )
                    }}
                    className="w-full border-b border-chocolate/20 bg-transparent font-serif text-lg text-chocolate"
                  />
                  <div className="mt-1 text-[10px] text-taupe">
                    {look.occasions.join(' · ')}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4">
                <label className="text-[9px] uppercase tracking-wider text-taupe">
                  Vanshika&apos;s Note
                </label>
                <input
                  disabled={role !== 'admin'}
                  type="text"
                  value={look.vanshikaNote}
                  onChange={(e) => {
                    const val = e.target.value
                    setRackLooks((prev) =>
                      prev.map((x) => (x.id === look.id ? { ...x, vanshikaNote: val } : x))
                    )
                  }}
                  className="w-full border-b border-chocolate/20 bg-transparent py-1 text-[12px]"
                />
              </div>
              <div className="lg:col-span-1">
                <label className="text-[9px] uppercase tracking-wider text-taupe">Order</label>
                <input
                  disabled={role !== 'admin'}
                  type="number"
                  value={look.sortOrder}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    setRackLooks((prev) =>
                      prev.map((x) => (x.id === look.id ? { ...x, sortOrder: val } : x))
                    )
                  }}
                  className="w-full border-b border-chocolate/20 bg-transparent py-1 text-[12px]"
                />
              </div>
              <div className="flex items-center gap-3 text-[11px] lg:col-span-2">
                <label className="flex items-center gap-1">
                  <input
                    disabled={role !== 'admin'}
                    type="checkbox"
                    checked={look.active}
                    onChange={(e) => {
                      const v = e.target.checked
                      setRackLooks((prev) =>
                        prev.map((x) => (x.id === look.id ? { ...x, active: v } : x))
                      )
                    }}
                  />
                  Active
                </label>
                <label className="flex items-center gap-1">
                  <input
                    disabled={role !== 'admin'}
                    type="checkbox"
                    checked={look.featured}
                    onChange={(e) => {
                      const v = e.target.checked
                      setRackLooks((prev) =>
                        prev.map((x) => (x.id === look.id ? { ...x, featured: v } : x))
                      )
                    }}
                  />
                  Featured
                </label>
              </div>
              <div className="lg:col-span-1">
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={async () => {
                      setNotice(null)
                      const res = await fetch('/api/rack', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          id: look.id,
                          name: look.name,
                          vanshikaNote: look.vanshikaNote,
                          sortOrder: look.sortOrder,
                          active: look.active,
                          featured: look.featured,
                        }),
                      })
                      if (res.ok) {
                        const d = await res.json()
                        setRackLooks(d.looks || [])
                        setNotice(`Saved Rack look: ${look.name}`)
                      } else {
                        setNotice('Failed to update Rack look.')
                      }
                    }}
                    className="w-full border border-chocolate bg-chocolate px-2 py-2 text-[9px] uppercase tracking-wider text-ivory hover:bg-gold hover:text-chocolate-deep"
                  >
                    Save
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : subTab === 'fabrics' ? (
        <div className="space-y-3">
          {fabrics.map((fab) => (
            <div
              key={fab.id}
              className="grid grid-cols-1 items-center gap-3 border border-chocolate/12 bg-alabaster p-4 lg:grid-cols-12"
            >
              <div className="flex items-center gap-3 lg:col-span-4">
                <span
                  className="h-9 w-9 shrink-0 border border-chocolate/20"
                  style={{ backgroundColor: fab.swatchHex }}
                />
                <div>
                  <div className="font-serif text-lg text-chocolate">{fab.name}</div>
                  <div className="text-[11px] text-taupe">
                    {fab.material} · {fab.pattern} · {fab.gsm} gsm
                  </div>
                </div>
              </div>
              <div className="lg:col-span-3">
                <label className="text-[9px] uppercase tracking-wider text-taupe">Mill</label>
                <input
                  disabled={role !== 'admin'}
                  type="text"
                  value={fab.mill}
                  onChange={(e) => {
                    const val = e.target.value
                    setFabrics((prev) =>
                      prev.map((f) => (f.id === fab.id ? { ...f, mill: val } : f))
                    )
                  }}
                  className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px] disabled:opacity-60"
                />
              </div>
              <div className="lg:col-span-1">
                <label className="text-[9px] uppercase tracking-wider text-taupe">+INR</label>
                <input
                  disabled={role !== 'admin'}
                  type="number"
                  value={fab.priceInr}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setFabrics((prev) =>
                      prev.map((f) => (f.id === fab.id ? { ...f, priceInr: v } : f))
                    )
                  }}
                  className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px] disabled:opacity-60"
                />
              </div>
              <div className="lg:col-span-1">
                <label className="text-[9px] uppercase tracking-wider text-taupe">+AED</label>
                <input
                  disabled={role !== 'admin'}
                  type="number"
                  value={fab.priceAed}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setFabrics((prev) =>
                      prev.map((f) => (f.id === fab.id ? { ...f, priceAed: v } : f))
                    )
                  }}
                  className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px] disabled:opacity-60"
                />
              </div>
              <div className="flex items-center gap-3 text-[11px] lg:col-span-2">
                <label className="flex items-center gap-1">
                  <input
                    disabled={role !== 'admin'}
                    type="checkbox"
                    checked={fab.inStock}
                    onChange={(e) => {
                      const v = e.target.checked
                      setFabrics((prev) =>
                        prev.map((f) => (f.id === fab.id ? { ...f, inStock: v } : f))
                      )
                    }}
                  />
                  Stock
                </label>
                <label className="flex items-center gap-1">
                  <input
                    disabled={role !== 'admin'}
                    type="checkbox"
                    checked={fab.active}
                    onChange={(e) => {
                      const v = e.target.checked
                      setFabrics((prev) =>
                        prev.map((f) => (f.id === fab.id ? { ...f, active: v } : f))
                      )
                    }}
                  />
                  Active
                </label>
              </div>
              <div className="lg:col-span-1">
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() =>
                      patchCms(
                        {
                          entity: 'fabric',
                          id: fab.id,
                          mill: fab.mill,
                          priceInr: fab.priceInr,
                          priceAed: fab.priceAed,
                          inStock: fab.inStock,
                          active: fab.active,
                        },
                        fab.name
                      )
                    }
                    className="w-full border border-chocolate bg-chocolate px-2 py-2 text-[9px] uppercase tracking-wider text-ivory hover:bg-gold hover:text-chocolate-deep"
                  >
                    Save
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : subTab === 'garments' ? (
        <div className="space-y-8">
          <div className="space-y-3">
            <h3 className="font-serif text-2xl font-light text-chocolate">
              Garment Base Prices &amp; Availability
            </h3>
            {garments.map((g) => (
              <div
                key={g.code}
                className="grid grid-cols-1 items-center gap-3 border border-chocolate/12 bg-alabaster p-4 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <div className="font-serif text-lg text-chocolate">{g.name}</div>
                  <div className="text-[11px] text-taupe">{g.subtitle}</div>
                </div>
                <div className="lg:col-span-2">
                  <label className="text-[9px] uppercase tracking-wider text-taupe">
                    Base INR
                  </label>
                  <input
                    disabled={role !== 'admin'}
                    type="number"
                    value={g.baseInr}
                    onChange={(e) => {
                      const v = Number(e.target.value)
                      setGarments((prev) =>
                        prev.map((x) => (x.code === g.code ? { ...x, baseInr: v } : x))
                      )
                    }}
                    className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-[9px] uppercase tracking-wider text-taupe">
                    Base AED
                  </label>
                  <input
                    disabled={role !== 'admin'}
                    type="number"
                    value={g.baseAed}
                    onChange={(e) => {
                      const v = Number(e.target.value)
                      setGarments((prev) =>
                        prev.map((x) => (x.code === g.code ? { ...x, baseAed: v } : x))
                      )
                    }}
                    className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px]"
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="flex items-center gap-1 text-[11px]">
                    <input
                      disabled={role !== 'admin'}
                      type="checkbox"
                      checked={g.active}
                      onChange={(e) => {
                        const v = e.target.checked
                        setGarments((prev) =>
                          prev.map((x) => (x.code === g.code ? { ...x, active: v } : x))
                        )
                      }}
                    />
                    Active
                  </label>
                </div>
                <div className="lg:col-span-2">
                  {role === 'admin' && (
                    <button
                      type="button"
                      onClick={() =>
                        patchCms(
                          {
                            entity: 'garment',
                            code: g.code,
                            baseInr: g.baseInr,
                            baseAed: g.baseAed,
                            active: g.active,
                          },
                          g.name
                        )
                      }
                      className="w-full border border-chocolate bg-chocolate px-3 py-2 text-[9px] uppercase tracking-wider text-ivory hover:bg-gold hover:text-chocolate-deep"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-2xl font-light text-chocolate">
              Curated Signature Looks
            </h3>
            {looks.map((look) => (
              <div
                key={look.slug}
                className="flex items-center justify-between border border-chocolate/12 bg-alabaster p-4"
              >
                <div>
                  <div className="font-serif text-lg text-chocolate">{look.title}</div>
                  <div className="text-[12px] text-taupe">{look.subtitle}</div>
                </div>
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() =>
                      patchCms(
                        {
                          entity: 'signatureLook',
                          slug: look.slug,
                          active: !look.active,
                        },
                        look.title
                      )
                    }
                    className={`border px-4 py-2 text-[9px] uppercase tracking-wider ${
                      look.active
                        ? 'border-chocolate bg-chocolate text-ivory'
                        : 'border-chocolate/25 text-taupe'
                    }`}
                  >
                    {look.active ? 'Enabled' : 'Disabled'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {options.map((opt) => (
            <div
              key={`${opt.stepKey}-${opt.groupKey}-${opt.id}`}
              className="grid grid-cols-1 items-center gap-3 border border-chocolate/12 bg-alabaster p-3.5 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <span className="text-[9px] uppercase tracking-wider text-gold">
                  {opt.stepKey} · {opt.groupKey}
                </span>
                <div className="text-[13px] font-medium text-chocolate">{opt.label}</div>
              </div>
              <div className="lg:col-span-2">
                <input
                  disabled={role !== 'admin'}
                  type="number"
                  value={opt.priceInr}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setOptions((prev) =>
                      prev.map((o) =>
                        o.stepKey === opt.stepKey &&
                        o.groupKey === opt.groupKey &&
                        o.id === opt.id
                          ? { ...o, priceInr: v }
                          : o
                      )
                    )
                  }}
                  className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px]"
                  aria-label={`${opt.label} INR`}
                />
              </div>
              <div className="lg:col-span-2">
                <input
                  disabled={role !== 'admin'}
                  type="number"
                  value={opt.priceAed}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setOptions((prev) =>
                      prev.map((o) =>
                        o.stepKey === opt.stepKey &&
                        o.groupKey === opt.groupKey &&
                        o.id === opt.id
                          ? { ...o, priceAed: v }
                          : o
                      )
                    )
                  }}
                  className="w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px]"
                  aria-label={`${opt.label} AED`}
                />
              </div>
              <div className="lg:col-span-1">
                <label className="flex items-center gap-1 text-[11px]">
                  <input
                    disabled={role !== 'admin'}
                    type="checkbox"
                    checked={opt.active}
                    onChange={(e) => {
                      const v = e.target.checked
                      setOptions((prev) =>
                        prev.map((o) =>
                          o.stepKey === opt.stepKey &&
                          o.groupKey === opt.groupKey &&
                          o.id === opt.id
                            ? { ...o, active: v }
                            : o
                        )
                      )
                    }}
                  />
                  On
                </label>
              </div>
              <div className="lg:col-span-2">
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() =>
                      patchCms(
                        {
                          entity: 'option',
                          stepKey: opt.stepKey,
                          groupKey: opt.groupKey,
                          id: opt.id,
                          priceInr: opt.priceInr,
                          priceAed: opt.priceAed,
                          active: opt.active,
                        },
                        opt.label
                      )
                    }
                    className="w-full border border-chocolate bg-chocolate px-3 py-1.5 text-[9px] uppercase tracking-wider text-ivory hover:bg-gold hover:text-chocolate-deep"
                  >
                    Save
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
