'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Download, Lock, LogOut, Printer, RefreshCw, Save, ShieldCheck } from 'lucide-react'
import {
  LEAD_STATUSES,
  PAYMENT_STATUSES,
  STORE_PAYMENT_STATUSES,
  STORE_REFUND_STATUSES,
  type LeadStatus,
  type PaymentStatus,
  type StorePaymentStatus,
  type StoreRefundStatus,
} from '@/lib/brand-config'
import type {
  LeadRecord,
  RevenueAttributionSummary,
  RevenueByCurrency,
  StoreOrderRecord,
} from '@/lib/db'
import type { CatalogProduct, ProductAvailability } from '@/lib/catalog-seed'
import type { UserRole } from '@/lib/auth'
import { openPrintableRequestDocument } from '@/lib/invoice-print'
import { AdminAtelierPanel } from './admin-atelier-panel'

function formatRevenueByCurrency(rev?: RevenueByCurrency | null): string {
  if (!rev) return 'AED 0'
  const parts: string[] = []
  if (rev.AED > 0) parts.push(`AED ${rev.AED.toLocaleString()}`)
  if (rev.INR > 0) parts.push(`INR ${rev.INR.toLocaleString()}`)
  if (rev.USD > 0) parts.push(`USD ${rev.USD.toLocaleString()}`)
  return parts.length > 0 ? parts.join(' + ') : 'AED 0'
}

interface AdminDashboardProps {
  initialSession: {
    authenticated: boolean
    role?: UserRole
    label?: string
    usingDefaultCredentials: boolean
  }
}

export function AdminDashboard({ initialSession }: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialSession.authenticated)
  const [role, setRole] = useState<UserRole>(initialSession.role || 'admin')
  const [roleLabel, setRoleLabel] = useState(initialSession.label || '')
  const [usingDefaultCreds, setUsingDefaultCreds] = useState(
    initialSession.usingDefaultCredentials
  )

  // Login state
  const [loginRole, setLoginRole] = useState<UserRole>('admin')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  // Dashboard tabs
  const [activeTab, setActiveTab] = useState<'leads' | 'orders' | 'catalogue' | 'atelier'>('leads')

  // Leads state
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [loadingLeads, setLoadingLeads] = useState(false)
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null)
  const [savingLead, setSavingLead] = useState(false)
  const [leadNotice, setLeadNotice] = useState<string | null>(null)

  // Lead filters
  const [filterLocation, setFilterLocation] = useState('All')
  const [filterSource, setFilterSource] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')

  // Selected lead edit fields
  const [editStatus, setEditStatus] = useState<LeadStatus>('New')
  const [editNotes, setEditNotes] = useState('')
  const [editOutcome, setEditOutcome] = useState('')
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<PaymentStatus>('Not Applicable')
  const [editSaleAmount, setEditSaleAmount] = useState('')

  // Store orders & revenue attribution state
  const [storeOrders, setStoreOrders] = useState<StoreOrderRecord[]>([])
  const [revenueSummary, setRevenueSummary] = useState<RevenueAttributionSummary | null>(null)
  const [storageMode, setStorageMode] = useState<'google_sheets' | 'local_sqlite' | null>(null)
  const [savingOrderId, setSavingOrderId] = useState<number | null>(null)
  const [orderNotice, setOrderNotice] = useState<string | null>(null)

  // Products state
  const [products, setProducts] = useState<CatalogProduct[]>([])
  const [savingSlug, setSavingSlug] = useState<string | null>(null)
  const [productNotice, setProductNotice] = useState<string | null>(null)

  const buildFilterQuery = useCallback(() => {
    const params = new URLSearchParams()
    if (filterLocation !== 'All') params.set('location', filterLocation)
    if (filterSource !== 'All') params.set('source', filterSource)
    if (filterStatus !== 'All') params.set('status', filterStatus)
    if (dateFrom) params.set('dateFrom', dateFrom)
    if (dateTo) params.set('dateTo', dateTo)
    if (search.trim()) params.set('search', search.trim())
    return params.toString()
  }, [filterLocation, filterSource, filterStatus, dateFrom, dateTo, search])

  const fetchLeads = useCallback(async () => {
    if (!authenticated) return
    setLoadingLeads(true)
    try {
      const qs = buildFilterQuery()
      const res = await fetch(`/api/leads${qs ? `?${qs}` : ''}`, {
        cache: 'no-store',
      })
      if (res.status === 401) {
        setAuthenticated(false)
        return
      }
      const data = await res.json()
      const list = (data.leads || []) as LeadRecord[]
      setLeads(list)
      if (selectedLead) {
        const refreshed = list.find((l) => l.id === selectedLead.id) || null
        setSelectedLead(refreshed)
      }
    } finally {
      setLoadingLeads(false)
    }
  }, [authenticated, buildFilterQuery, selectedLead])

  const fetchProducts = useCallback(async () => {
    const res = await fetch('/api/products', { cache: 'no-store' })
    const data = await res.json()
    setProducts((data.products || []) as CatalogProduct[])
  }, [])

  const fetchStoreOrders = useCallback(async () => {
    if (!authenticated) return
    const res = await fetch('/api/store-orders', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      setStoreOrders((data.orders || []) as StoreOrderRecord[])
      setRevenueSummary((data.revenueSummary || null) as RevenueAttributionSummary | null)
      if (data.storageMode === 'google_sheets' || data.storageMode === 'local_sqlite') {
        setStorageMode(data.storageMode)
      }
    }
  }, [authenticated])

  useEffect(() => {
    if (authenticated) {
      fetchLeads()
      fetchProducts()
      fetchStoreOrders()
    }
  }, [authenticated, fetchLeads, fetchProducts, fetchStoreOrders])

  useEffect(() => {
    if (selectedLead) {
      setEditStatus(selectedLead.status)
      setEditNotes(selectedLead.internalNotes)
      setEditOutcome(selectedLead.consultationOutcome || '')
      setEditPaymentStatus(selectedLead.verifiedPaymentStatus)
      setEditSaleAmount(selectedLead.verifiedSaleAmount || '')
    }
  }, [selectedLead])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    setLoggingIn(true)
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: loginRole, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setLoginError(data.error || 'Invalid credentials.')
        return
      }
      setAuthenticated(true)
      setRole(data.role)
      setRoleLabel(data.label)
      setUsingDefaultCreds(Boolean(data.usingDefaultCredentials))
      setPassword('')
    } catch {
      setLoginError('Authentication request failed.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/session', { method: 'DELETE' })
    setAuthenticated(false)
    setLeads([])
    setSelectedLead(null)
  }

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLead) return
    setSavingLead(true)
    setLeadNotice(null)
    try {
      const res = await fetch(`/api/leads/${selectedLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadCode: selectedLead.leadCode,
          status: editStatus,
          internalNotes: editNotes,
          consultationOutcome: editOutcome,
          ...(role === 'admin'
            ? {
                verifiedPaymentStatus: editPaymentStatus,
                verifiedSaleAmount: editSaleAmount,
              }
            : {}),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setLeadNotice(data.error || 'Unable to save lead update.')
        return
      }
      const updated = data.lead as LeadRecord
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setSelectedLead(updated)
      setLeadNotice(`Saved changes for ${updated.leadCode}.`)
      fetchStoreOrders()
    } finally {
      setSavingLead(false)
    }
  }

  const handleSaveProductPrice = async (product: CatalogProduct) => {
    if (role !== 'admin') return
    setSavingSlug(product.slug)
    setProductNotice(null)
    try {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: product.slug,
          priceDisplay: product.priceDisplay,
          priceAmount: product.priceAmount,
          currency: product.currency,
          availability: product.availability,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setProductNotice(data.error || 'Unable to update price.')
        return
      }
      setProducts((prev) =>
        prev.map((p) => (p.slug === product.slug ? (data.product as CatalogProduct) : p))
      )
      setProductNotice(`Updated pricing for "${product.name}".`)
    } finally {
      setSavingSlug(null)
    }
  }

  const printCollectionInvoice = (ord: StoreOrderRecord) => {
    openPrintableRequestDocument({
      mode: 'invoice',
      requestId: ord.orderCode,
      invoiceNumber: ord.invoiceNumber,
      leadCode: ord.leadCode,
      categoryLabel: 'Collection Order Invoice',
      createdAt: ord.createdAt,
      issuedAt: ord.invoiceIssuedAt,
      status: ord.paymentStatus,
      paymentStatus: ord.paymentStatus === 'Paid' ? 'Paid in Full' : 'Awaiting Offline Settlement',
      location: ord.location,
      customerName: ord.customerName,
      customerPhone: ord.customerPhone,
      customerEmail: ord.customerEmail,
      shippingAddress: ord.shippingAddress,
      items: ord.items.map((it) => ({
        title: it.name,
        detail: `${it.category} · Size ${it.size}`,
        qty: it.qty,
        amountText:
          it.lineTotal !== null
            ? `${it.currency} ${it.lineTotal.toLocaleString()}`
            : 'Price Confirmed by Concierge',
      })),
      totalDisplay: `${ord.currency} ${ord.totalAmount.toLocaleString()}`,
      notes: ord.notes,
      hasPendingPrices: ord.items.some((i) => i.lineTotal === null),
    })
  }

  const handleSaveStoreOrder = async (order: StoreOrderRecord, issueInvoice = false) => {
    if (role !== 'admin') return
    setSavingOrderId(order.id)
    setOrderNotice(null)
    try {
      const res = await fetch(`/api/store-orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.orderCode,
          paymentStatus: order.paymentStatus,
          refundStatus: order.refundStatus,
          invoiceNumber: order.invoiceNumber,
          notes: order.notes,
          issueInvoice,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setOrderNotice(data.error || 'Unable to update collection request.')
        return
      }
      const nextOrder = (data.order || order) as StoreOrderRecord
      setStoreOrders((prev) =>
        prev.map((o) => (o.orderCode === order.orderCode ? nextOrder : o))
      )
      if (data.revenueSummary) {
        setRevenueSummary(data.revenueSummary as RevenueAttributionSummary)
      }
      setOrderNotice(
        issueInvoice && nextOrder.invoiceNumber
          ? `Issued Invoice ${nextOrder.invoiceNumber} for Request ${nextOrder.orderCode}.`
          : `Updated request ${nextOrder.orderCode}.`
      )
      if (issueInvoice) {
        printCollectionInvoice(nextOrder)
      }
    } finally {
      setSavingOrderId(null)
    }
  }

  const stats = useMemo(() => {
    return {
      total: leads.length,
      newCount: leads.filter((l) => l.status === 'New').length,
      confirmed: leads.filter((l) => l.status === 'Appointment Confirmed').length,
      converted: leads.filter((l) => l.status === 'Converted').length,
      dubai: leads.filter((l) => l.location === 'Dubai').length,
      delhi: leads.filter((l) => l.location === 'Delhi').length,
    }
  }, [leads])

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-6 py-24">
        <div className="border border-chocolate/15 bg-alabaster p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-luxe text-gold">
            <Lock className="h-3.5 w-3.5" />
            <span>Authorised Access Only</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-light text-chocolate">
            Vanshika Babbar &amp; Agency X Portal
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-taupe">
            Private lead management and catalogue administration. Customer data is never
            exposed publicly.
          </p>

          {storageMode && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-chocolate/12 bg-alabaster px-4 py-2.5 text-[12px] text-chocolate">
          <span>
            <strong>Backend Capture Mode:</strong>{' '}
            {storageMode === 'google_sheets'
              ? 'Google Sheets Live Sync Active (Collection_Requests, Custom_Suit_Requests, Leads, Saved_Designs)'
              : 'Local SQLite Storage (set GOOGLE_SHEETS_WEBHOOK_URL in env to capture and read directly from Google Sheets)'}
          </span>
        </div>
      )}

      {usingDefaultCreds && (
            <div className="mt-5 border border-gold/50 bg-beige/70 p-4 text-[12px] leading-relaxed text-chocolate">
              <strong>Configuration Notice:</strong> Environment variables{' '}
              <code>ADMIN_PASSWORD</code>, <code>AGENCY_PASSWORD</code>, and{' '}
              <code>ADMIN_SESSION_SECRET</code> are not all configured. Set them in{' '}
              <code>.env.local</code> or deployment environment settings before
              production sign-in.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label className="text-[10px] uppercase tracking-luxe text-taupe">
                Access Role
              </label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLoginRole('admin')}
                  className={`border px-3 py-2.5 text-[10px] uppercase tracking-luxe transition-colors ${
                    loginRole === 'admin'
                      ? 'border-chocolate bg-chocolate text-ivory'
                      : 'border-chocolate/20 text-chocolate hover:border-gold'
                  }`}
                >
                  House Admin
                </button>
                <button
                  type="button"
                  onClick={() => setLoginRole('agency')}
                  className={`border px-3 py-2.5 text-[10px] uppercase tracking-luxe transition-colors ${
                    loginRole === 'agency'
                      ? 'border-chocolate bg-chocolate text-ivory'
                      : 'border-chocolate/20 text-chocolate hover:border-gold'
                  }`}
                >
                  Agency X
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="portal-password" className="text-[10px] uppercase tracking-luxe text-taupe">
                Access Passphrase
              </label>
              <input
                id="portal-password"
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter role passphrase"
                className="mt-2 w-full border-b border-chocolate/25 bg-transparent py-2.5 text-[14px] text-chocolate focus:border-gold focus:outline-none"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-[12px] text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full border border-chocolate bg-chocolate py-3.5 text-[10px] uppercase tracking-luxe text-ivory transition-colors hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
            >
              {loggingIn ? 'Verifying...' : 'Sign In to Portal'}
            </button>
          </form>

          <div className="mt-6 border-t border-chocolate/10 pt-4 text-center">
            <Link
              href="/"
              className="text-[10px] uppercase tracking-luxe text-taupe hover:text-chocolate"
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const exportUrl = `/api/leads/export${buildFilterQuery() ? `?${buildFilterQuery()}` : ''}`

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-6 border-b border-chocolate/15 pb-8 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-luxe text-gold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{roleLabel}</span>
          </div>
          <h1 className="mt-2 font-serif text-4xl font-light text-chocolate">
            Lead Tracking &amp; Catalogue Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`border px-5 py-2.5 text-[10px] uppercase tracking-luxe ${
              activeTab === 'leads'
                ? 'border-chocolate bg-chocolate text-ivory'
                : 'border-chocolate/20 bg-alabaster text-chocolate hover:border-gold'
            }`}
          >
            Enquiries ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`border px-5 py-2.5 text-[10px] uppercase tracking-luxe ${
              activeTab === 'orders'
                ? 'border-chocolate bg-chocolate text-ivory'
                : 'border-chocolate/20 bg-alabaster text-chocolate hover:border-gold'
            }`}
          >
            Collection Requests ({storeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalogue')}
            className={`border px-5 py-2.5 text-[10px] uppercase tracking-luxe ${
              activeTab === 'catalogue'
                ? 'border-chocolate bg-chocolate text-ivory'
                : 'border-chocolate/20 bg-alabaster text-chocolate hover:border-gold'
            }`}
          >
            Catalogue Pricing ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('atelier')}
            className={`border px-5 py-2.5 text-[10px] uppercase tracking-luxe ${
              activeTab === 'atelier'
                ? 'border-chocolate bg-chocolate text-ivory'
                : 'border-chocolate/20 bg-alabaster text-chocolate hover:border-gold'
            }`}
          >
            Custom Suits CMS
          </button>
          <Link
            href="/"
            className="border border-chocolate/20 px-4 py-2.5 text-[10px] uppercase tracking-luxe text-chocolate hover:border-gold"
          >
            View Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-chocolate/20 px-4 py-2.5 text-[10px] uppercase tracking-luxe text-taupe hover:border-chocolate hover:text-chocolate"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {storageMode && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-chocolate/12 bg-alabaster px-4 py-2.5 text-[12px] text-chocolate">
          <span>
            <strong>Backend Capture Mode:</strong>{' '}
            {storageMode === 'google_sheets'
              ? 'Google Sheets Live Sync Active (Collection_Requests, Custom_Suit_Requests, Leads, Saved_Designs)'
              : 'Local SQLite Storage (set GOOGLE_SHEETS_WEBHOOK_URL in env to capture and read directly from Google Sheets)'}
          </span>
        </div>
      )}

      {usingDefaultCreds && (
        <div className="mt-6 border border-gold/50 bg-beige/70 px-5 py-3 text-[12px] text-chocolate">
          <strong>Security Reminder:</strong> Running with default dev passphrases. Set{' '}
          <code>ADMIN_PASSWORD</code>, <code>AGENCY_PASSWORD</code>, and{' '}
          <code>ADMIN_SESSION_SECRET</code> in your server environment before launch.
        </div>
      )}

      {activeTab === 'leads' ? (
        <div className="mt-8 space-y-8">
          {/* Separated Revenue Attribution Strip */}
          {revenueSummary && (
            <div className="grid grid-cols-1 gap-4 border border-gold/40 bg-[#f5f1ea] p-5 md:grid-cols-3">
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <p className="text-[9px] uppercase tracking-luxe text-gold">
                  Direct Store Revenue Collected
                </p>
                <p className="mt-1 font-serif text-2xl text-chocolate">
                  {formatRevenueByCurrency(revenueSummary.storeRevenueCollected)}
                </p>
                <p className="mt-1 text-[11px] text-taupe">
                  {revenueSummary.storeOrderCounts.paid} Paid ·{' '}
                  {revenueSummary.storeOrderCounts.awaitingPayment} Pending Confirmation / Invoice ·{' '}
                  {revenueSummary.storeOrderCounts.refundedOrCancelled} Refunded/Cancelled
                </p>
              </div>
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <p className="text-[9px] uppercase tracking-luxe text-gold">
                  Appointment Sales (Verified)
                </p>
                <p className="mt-1 font-serif text-2xl text-chocolate">
                  {formatRevenueByCurrency(revenueSummary.appointmentRevenueCollected)}
                </p>
                <p className="mt-1 text-[11px] text-taupe">
                  {revenueSummary.appointmentCounts.converted} Converted ·{' '}
                  {revenueSummary.appointmentCounts.confirmed} Confirmed (raw enquiries = 0)
                </p>
              </div>
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <p className="text-[9px] uppercase tracking-luxe text-gold">
                  Total Verified Website Revenue
                </p>
                <p className="mt-1 font-serif text-2xl text-chocolate">
                  {formatRevenueByCurrency(revenueSummary.totalWebsiteRevenue)}
                </p>
                <p className="mt-1 text-[11px] text-taupe">
                  Counted strictly from verified paid sales only.
                </p>
              </div>
            </div>
          )}

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Filtered Leads', val: stats.total },
              { label: 'New', val: stats.newCount },
              { label: 'Confirmed', val: stats.confirmed },
              { label: 'Converted', val: stats.converted },
              { label: 'Dubai', val: stats.dubai },
              { label: 'Delhi', val: stats.delhi },
            ].map((k) => (
              <div key={k.label} className="border border-chocolate/12 bg-alabaster p-4">
                <div className="text-[9px] uppercase tracking-luxe text-taupe">{k.label}</div>
                <div className="mt-1 font-serif text-3xl font-light text-chocolate">
                  {k.val}
                </div>
              </div>
            ))}
          </div>

          {/* Filters Bar */}
          <div className="grid grid-cols-1 gap-4 border border-chocolate/12 bg-alabaster p-5 sm:grid-cols-2 lg:grid-cols-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Lead ID, name, email..."
              className="border-b border-chocolate/20 bg-transparent py-2 text-[13px] text-chocolate focus:border-gold focus:outline-none lg:col-span-2"
            />

            <select
              aria-label="Filter by location"
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="border-b border-chocolate/20 bg-alabaster py-2 text-[13px] text-chocolate focus:border-gold focus:outline-none"
            >
              <option value="All">All Locations</option>
              <option value="Dubai">Dubai</option>
              <option value="Delhi">Delhi</option>
            </select>

            <select
              aria-label="Filter by source"
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="border-b border-chocolate/20 bg-alabaster py-2 text-[13px] text-chocolate focus:border-gold focus:outline-none"
            >
              <option value="All">All Sources</option>
              <option value="collection_request">Collection Request</option>
              <option value="atelier_table_cart_order">Custom Suit Request</option>
              <option value="atelier_table_fitting_booking">Custom Suit Fitting</option>
              <option value="appointment_form">Appointment Form</option>
              <option value="product_enquiry">Product Enquiry</option>
              <option value="contact_form">Contact Form</option>
              <option value="whatsapp_concierge">WhatsApp Concierge</option>
            </select>

            <select
              aria-label="Filter by status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border-b border-chocolate/20 bg-alabaster py-2 text-[13px] text-chocolate focus:border-gold focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchLeads}
                className="inline-flex items-center gap-1.5 border border-chocolate/20 px-3 py-2 text-[10px] uppercase tracking-luxe text-chocolate hover:border-gold"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Refresh</span>
              </button>
              <a
                href={exportUrl}
                className="inline-flex items-center gap-1.5 border border-chocolate bg-chocolate px-3 py-2 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep"
              >
                <Download className="h-3 w-3" />
                <span>CSV</span>
              </a>
            </div>

            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
              <label className="text-[10px] uppercase tracking-luxe text-taupe">From</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="border-b border-chocolate/20 bg-transparent py-1.5 text-[12px] text-chocolate focus:border-gold focus:outline-none"
              />
              <label className="ml-2 text-[10px] uppercase tracking-luxe text-taupe">To</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="border-b border-chocolate/20 bg-transparent py-1.5 text-[12px] text-chocolate focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Leads Table + Detail Panel */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="overflow-x-auto border border-chocolate/12 bg-alabaster lg:col-span-7">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-chocolate/15 bg-beige/60 text-[9px] uppercase tracking-luxe text-taupe">
                    <th className="p-4">Lead ID</th>
                    <th className="p-4">Client</th>
                    <th className="p-4">Location &amp; Service</th>
                    <th className="p-4">Source / UTM</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-chocolate/10">
                  {loadingLeads ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-taupe">
                        Loading enquiries...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-taupe">
                        No enquiries match the active filters.
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => {
                      const active = selectedLead?.id === lead.id
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => {
                            setSelectedLead(lead)
                            setLeadNotice(null)
                          }}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-beige/70' : 'hover:bg-ivory'
                          }`}
                        >
                          <td className="p-4 align-top">
                            <div className="font-medium text-chocolate">{lead.leadCode}</div>
                            <div className="mt-1 text-[11px] text-taupe">
                              {new Date(lead.createdAt).toLocaleString()}
                            </div>
                          </td>
                          <td className="p-4 align-top">
                            <div className="font-medium text-chocolate">{lead.name}</div>
                            <div className="mt-0.5 text-[12px] text-taupe">{lead.phone}</div>
                          </td>
                          <td className="p-4 align-top">
                            <div className="text-chocolate">{lead.location}</div>
                            <div className="mt-0.5 text-[12px] text-taupe">{lead.service}</div>
                          </td>
                          <td className="p-4 align-top">
                            <div className="text-[12px] text-chocolate">{lead.source}</div>
                            {lead.utmCampaign && (
                              <div className="mt-0.5 text-[11px] text-gold">
                                {lead.utmSource || 'utm'}: {lead.utmCampaign}
                              </div>
                            )}
                          </td>
                          <td className="p-4 align-top">
                            <span className="inline-block border border-chocolate/20 bg-ivory px-2.5 py-1 text-[10px] uppercase tracking-wider text-chocolate">
                              {lead.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Selected Lead Detail & Management */}
            <div className="border border-chocolate/12 bg-alabaster p-6 lg:col-span-5">
              {selectedLead ? (
                <form onSubmit={handleSaveLead} className="space-y-5">
                  <div className="border-b border-chocolate/10 pb-4">
                    <span className="text-[10px] uppercase tracking-luxe text-gold">
                      {selectedLead.leadCode}
                    </span>
                    <h2 className="mt-1 font-serif text-3xl font-light text-chocolate">
                      {selectedLead.name}
                    </h2>
                    <p className="mt-1 text-[12px] text-taupe">
                      Received {new Date(selectedLead.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-[13px]">
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Phone
                      </span>
                      <span className="text-chocolate">{selectedLead.phone}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Email
                      </span>
                      <span className="break-all text-chocolate">{selectedLead.email}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Location
                      </span>
                      <span className="text-chocolate">{selectedLead.location}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Preferred Date
                      </span>
                      <span className="text-chocolate">
                        {selectedLead.preferredDate || 'Not specified'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Service
                      </span>
                      <span className="text-chocolate">{selectedLead.service}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-luxe text-taupe">
                        Source / Page
                      </span>
                      <span className="text-chocolate">
                        {selectedLead.source} ({selectedLead.sourcePage})
                      </span>
                    </div>
                  </div>

                  {selectedLead.productName && (
                    <div className="border border-chocolate/10 bg-ivory p-3 text-[12px]">
                      <span className="text-[9px] uppercase tracking-luxe text-gold">
                        Product Enquired
                      </span>
                      <p className="mt-1 text-chocolate">{selectedLead.productName}</p>
                      {selectedLead.designCode && (
                        <Link
                          href={`/design/${selectedLead.designCode}`}
                          className="mt-1 inline-block text-[10px] uppercase tracking-wider text-gold underline"
                        >
                          View Atelier Design {selectedLead.designCode} →
                        </Link>
                      )}
                    </div>
                  )}

                  {(selectedLead.utmSource ||
                    selectedLead.utmMedium ||
                    selectedLead.utmCampaign) && (
                    <div className="border border-chocolate/10 bg-ivory p-3 text-[12px]">
                      <span className="text-[9px] uppercase tracking-luxe text-gold">
                        Campaign Attribution
                      </span>
                      <p className="mt-1 text-taupe">
                        Source: {selectedLead.utmSource || '-'} · Medium:{' '}
                        {selectedLead.utmMedium || '-'} · Campaign:{' '}
                        {selectedLead.utmCampaign || '-'}
                      </p>
                    </div>
                  )}

                  {selectedLead.message && (
                    <div className="border border-chocolate/10 bg-ivory p-3 text-[13px]">
                      <span className="text-[9px] uppercase tracking-luxe text-taupe">
                        Client Message
                      </span>
                      <p className="mt-1 whitespace-pre-wrap text-chocolate">
                        {selectedLead.message}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase tracking-luxe text-taupe">
                      Enquiry Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                      className="mt-1.5 w-full border border-chocolate/20 bg-ivory px-3 py-2 text-[13px] text-chocolate focus:border-gold focus:outline-none"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-luxe text-taupe">
                      Consultation Outcome
                    </label>
                    <input
                      type="text"
                      value={editOutcome}
                      onChange={(e) => setEditOutcome(e.target.value)}
                      placeholder="Bespoke suit selected, wardrobe styling planned, awaiting measurements..."
                      className="mt-1.5 w-full border border-chocolate/20 bg-ivory p-3 text-[13px] text-chocolate focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-luxe text-taupe">
                      Internal Notes
                    </label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Consultation follow-up notes, measurements scheduled, fabric interests..."
                      className="mt-1.5 w-full border border-chocolate/20 bg-ivory p-3 text-[13px] text-chocolate focus:border-gold focus:outline-none"
                    />
                  </div>

                  {/* Verified Sale & Payment Status — Admin Only */}
                  <div className="border-t border-chocolate/15 pt-4">
                    <span className="block text-[10px] uppercase tracking-luxe text-gold">
                      Verified Sale &amp; Payment Record (Manual Verification Only)
                    </span>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-[9px] uppercase tracking-luxe text-taupe">
                          Payment Status
                        </label>
                        <select
                          disabled={role !== 'admin'}
                          value={editPaymentStatus}
                          onChange={(e) =>
                            setEditPaymentStatus(e.target.value as PaymentStatus)
                          }
                          className="mt-1 w-full border border-chocolate/20 bg-ivory px-3 py-2 text-[12px] text-chocolate disabled:opacity-60"
                        >
                          {PAYMENT_STATUSES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] uppercase tracking-luxe text-taupe">
                          Verified Sale Amount
                        </label>
                        <input
                          disabled={role !== 'admin'}
                          type="text"
                          value={editSaleAmount}
                          onChange={(e) => setEditSaleAmount(e.target.value)}
                          placeholder="e.g. AED 18,500"
                          className="mt-1 w-full border border-chocolate/20 bg-ivory px-3 py-2 text-[12px] text-chocolate disabled:opacity-60"
                        />
                      </div>
                    </div>
                    {role !== 'admin' && (
                      <p className="mt-2 text-[11px] text-taupe">
                        Only House Leadership (Admin) may verify sales or payment status.
                      </p>
                    )}
                  </div>

                  {leadNotice && (
                    <p className="text-[12px] text-chocolate">{leadNotice}</p>
                  )}

                  <button
                    type="submit"
                    disabled={savingLead}
                    className="inline-flex w-full items-center justify-center gap-2 border border-chocolate bg-chocolate py-3 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingLead ? 'Saving...' : 'Save Lead Record'}</span>
                  </button>
                </form>
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center text-center text-[13px] text-taupe">
                  Select any enquiry row to view details, campaign UTM attribution, and
                  update status or internal notes.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : activeTab === 'orders' ? (
        /* Direct Store Orders Tab */
        <div className="mt-8 space-y-6">
          {revenueSummary && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <div className="text-[9px] uppercase tracking-luxe text-taupe">Store Revenue</div>
                <div className="mt-1 font-serif text-2xl text-chocolate">
                  {formatRevenueByCurrency(revenueSummary.storeRevenueCollected)}
                </div>
              </div>
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <div className="text-[9px] uppercase tracking-luxe text-taupe">Paid Orders</div>
                <div className="mt-1 font-serif text-2xl text-chocolate">
                  {revenueSummary.storeOrderCounts.paid}
                </div>
              </div>
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <div className="text-[9px] uppercase tracking-luxe text-taupe">Pending Call / Invoice</div>
                <div className="mt-1 font-serif text-2xl text-chocolate">
                  {revenueSummary.storeOrderCounts.awaitingPayment}
                </div>
              </div>
              <div className="border border-chocolate/12 bg-alabaster p-4">
                <div className="text-[9px] uppercase tracking-luxe text-taupe">Refunded / Cancelled</div>
                <div className="mt-1 font-serif text-2xl text-chocolate">
                  {revenueSummary.storeOrderCounts.refundedOrCancelled}
                </div>
              </div>
            </div>
          )}

          <div className="border border-gold/40 bg-beige/65 p-5 text-[13px] text-chocolate">
            <strong>Collection Requests — Confirmation Call &amp; Invoice:</strong>{' '}
            {role === 'admin'
              ? 'Call the customer to confirm size/availability, click "Issue & Print Invoice" to assign a VB-INV number, and mark Paid once offline transfer settles.'
              : 'Read-only view for Agency X. Only House Leadership (Admin) may log confirmation calls or issue invoices.'}
          </div>

          {orderNotice && (
            <div className="border border-gold bg-gold/10 px-4 py-3 text-[13px] text-chocolate">
              {orderNotice}
            </div>
          )}

          {storeOrders.length === 0 ? (
            <div className="border border-chocolate/12 bg-alabaster p-10 text-center text-[13px] text-taupe">
              No collection requests recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {storeOrders.map((order) => (
                <div
                  key={order.orderCode}
                  className="grid grid-cols-1 gap-5 border border-chocolate/12 bg-alabaster p-6 lg:grid-cols-12"
                >
                  <div className="space-y-2 lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif text-xl text-chocolate">{order.orderCode}</span>
                      <span className="border border-chocolate/20 px-2 py-0.5 text-[9px] uppercase tracking-luxe text-chocolate">
                        {order.location}
                      </span>
                      {order.invoiceNumber && (
                        <span className="border border-gold bg-gold/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-chocolate">
                          {order.invoiceNumber}
                        </span>
                      )}
                      {order.leadCode && (
                        <span className="text-[10px] text-taupe">Lead: {order.leadCode}</span>
                      )}
                    </div>
                    <div className="text-[11px] text-taupe">
                      Requested: {new Date(order.createdAt).toLocaleString()}
                    </div>
                    <p className="text-[13px] font-medium text-chocolate">
                      {order.customerName} · {order.customerPhone} · {order.customerEmail}
                    </p>
                    {order.shippingAddress && (
                      <p className="text-[12px] text-taupe">Address: {order.shippingAddress}</p>
                    )}
                    <div className="border-t border-chocolate/10 pt-2 text-[12px] text-chocolate">
                      {order.items.map((it, idx) => (
                        <div key={`${it.slug}-${idx}`}>
                          {it.qty}x {it.name} (Size {it.size}) —{' '}
                          {it.lineTotal !== null
                            ? `${it.currency} ${it.lineTotal.toLocaleString()}`
                            : 'Price Pending'}
                        </div>
                      ))}
                    </div>
                    <p className="text-[12px] font-medium text-chocolate">
                      Total: {order.currency} {order.totalAmount.toLocaleString()}
                      {order.discountCode ? ` · Code: ${order.discountCode}` : ''}
                    </p>
                    <p className="text-[11px] text-taupe">
                      Source: {order.orderSource} ({order.sourcePage})
                      {order.utmSource ? ` · UTM: ${order.utmSource}` : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Confirmation &amp; Invoice Status
                      </label>
                      <select
                        disabled={role !== 'admin'}
                        value={order.paymentStatus}
                        onChange={(e) => {
                          const ps = e.target.value as StorePaymentStatus
                          setStoreOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === order.orderCode ? { ...o, paymentStatus: ps } : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/25 bg-alabaster py-1.5 text-[12px] text-chocolate disabled:opacity-60"
                      >
                        {STORE_PAYMENT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Cancellation / Refund
                      </label>
                      <select
                        disabled={role !== 'admin'}
                        value={order.refundStatus}
                        onChange={(e) => {
                          const rs = e.target.value as StoreRefundStatus
                          setStoreOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === order.orderCode ? { ...o, refundStatus: rs } : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/25 bg-alabaster py-1.5 text-[12px] text-chocolate disabled:opacity-60"
                      >
                        {STORE_REFUND_STATUSES.map((rf) => (
                          <option key={rf} value={rf}>
                            {rf}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Invoice No. (Auto on Issue)
                      </label>
                      <input
                        disabled={role !== 'admin'}
                        type="text"
                        value={order.invoiceNumber || ''}
                        placeholder="Auto-generated VB-INV-..."
                        onChange={(e) => {
                          const val = e.target.value
                          setStoreOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === order.orderCode
                                ? { ...o, invoiceNumber: val || null }
                                : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px] text-chocolate disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase tracking-luxe text-taupe">
                        Call Confirmation / Dispatch Notes
                      </label>
                      <input
                        disabled={role !== 'admin'}
                        type="text"
                        value={order.notes}
                        placeholder="Called client, size confirmed..."
                        onChange={(e) => {
                          const val = e.target.value
                          setStoreOrders((prev) =>
                            prev.map((o) =>
                              o.orderCode === order.orderCode ? { ...o, notes: val } : o
                            )
                          )
                        }}
                        className="mt-1 w-full border-b border-chocolate/25 bg-transparent py-1 text-[12px] text-chocolate disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col justify-end gap-2 lg:col-span-2">
                    {role === 'admin' && (
                      <>
                        <button
                          type="button"
                          disabled={savingOrderId === order.id}
                          onClick={() => handleSaveStoreOrder(order, false)}
                          className="w-full border border-chocolate bg-chocolate px-3 py-2 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                        >
                          {savingOrderId === order.id ? 'Saving...' : 'Save Request'}
                        </button>
                        <button
                          type="button"
                          disabled={savingOrderId === order.id}
                          onClick={() => handleSaveStoreOrder(order, true)}
                          className="inline-flex w-full items-center justify-center gap-1.5 border border-gold bg-gold/15 px-3 py-2 text-[10px] uppercase tracking-luxe text-chocolate hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                        >
                          <Printer className="h-3 w-3" />
                          <span>Issue &amp; Print Invoice</span>
                        </button>
                      </>
                    )}
                    {order.invoiceNumber && role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => printCollectionInvoice(order)}
                        className="inline-flex w-full items-center justify-center gap-1.5 border border-chocolate/25 px-3 py-2 text-[10px] uppercase tracking-luxe text-chocolate"
                      >
                        <Printer className="h-3 w-3" />
                        <span>View Invoice</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'atelier' ? (
        <AdminAtelierPanel role={role} />
      ) : (
        /* Catalogue Pricing Tab */
        <div className="mt-8 space-y-6">
          <div className="border border-gold/40 bg-beige/65 p-5 text-[13px] text-chocolate">
            <strong>Sample Catalogue Pricing Management:</strong>{' '}
            {role === 'admin'
              ? 'Update display labels and e-commerce-ready numeric prices below. Changes reflect immediately on the public Collections page.'
              : 'Read-only view for Agency X. Only House Leadership (Admin) may modify official product prices.'}
          </div>

          {productNotice && (
            <div className="border border-chocolate/20 bg-alabaster px-5 py-3 text-[13px] text-chocolate">
              {productNotice}
            </div>
          )}

          <div className="space-y-4">
            {products.map((product) => (
              <div
                key={product.slug}
                className="grid grid-cols-1 items-center gap-4 border border-chocolate/12 bg-alabaster p-5 lg:grid-cols-12"
              >
                <div className="lg:col-span-3">
                  <span className="text-[9px] uppercase tracking-luxe text-gold">
                    {product.category}
                  </span>
                  <h3 className="font-serif text-xl text-chocolate">{product.name}</h3>
                </div>

                <div className="lg:col-span-2">
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Display Price Label
                  </label>
                  <input
                    disabled={role !== 'admin'}
                    type="text"
                    value={product.priceDisplay}
                    onChange={(e) => {
                      const val = e.target.value
                      setProducts((prev) =>
                        prev.map((p) =>
                          p.slug === product.slug ? { ...p, priceDisplay: val } : p
                        )
                      )
                    }}
                    className="mt-1 w-full border-b border-chocolate/25 bg-transparent py-1.5 text-[13px] text-chocolate focus:border-gold focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Numeric Amount
                  </label>
                  <input
                    disabled={role !== 'admin'}
                    type="number"
                    min={0}
                    value={product.priceAmount ?? ''}
                    onChange={(e) => {
                      const num = e.target.value === '' ? null : Number(e.target.value)
                      setProducts((prev) =>
                        prev.map((p) =>
                          p.slug === product.slug ? { ...p, priceAmount: num } : p
                        )
                      )
                    }}
                    placeholder="Optional"
                    className="mt-1 w-full border-b border-chocolate/25 bg-transparent py-1.5 text-[13px] text-chocolate focus:border-gold focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div className="lg:col-span-1">
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Currency
                  </label>
                  <select
                    disabled={role !== 'admin'}
                    value={product.currency}
                    onChange={(e) => {
                      const cur = e.target.value as CatalogProduct['currency']
                      setProducts((prev) =>
                        prev.map((p) =>
                          p.slug === product.slug ? { ...p, currency: cur } : p
                        )
                      )
                    }}
                    className="mt-1 w-full border-b border-chocolate/25 bg-alabaster py-1.5 text-[13px] text-chocolate disabled:opacity-60"
                  >
                    <option value="AED">AED</option>
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="text-[9px] uppercase tracking-luxe text-taupe">
                    Availability
                  </label>
                  <select
                    disabled={role !== 'admin'}
                    value={product.availability}
                    onChange={(e) => {
                      const avail = e.target.value as ProductAvailability
                      setProducts((prev) =>
                        prev.map((p) =>
                          p.slug === product.slug ? { ...p, availability: avail } : p
                        )
                      )
                    }}
                    className="mt-1 w-full border-b border-chocolate/25 bg-alabaster py-1.5 text-[12px] text-chocolate disabled:opacity-60"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Made to Order">Made to Order</option>
                    <option value="Pending Client Confirmation">Pending Client Confirmation</option>
                  </select>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  {role === 'admin' && (
                    <button
                      type="button"
                      disabled={savingSlug === product.slug}
                      onClick={() => handleSaveProductPrice(product)}
                      className="w-full border border-chocolate bg-chocolate px-4 py-2.5 text-[10px] uppercase tracking-luxe text-ivory hover:bg-gold hover:text-chocolate-deep disabled:opacity-50"
                    >
                      {savingSlug === product.slug ? 'Saving...' : 'Update Price'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
