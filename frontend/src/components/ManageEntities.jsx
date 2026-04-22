import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, AlertCircle, CheckCircle2, Users, Store, Package, RefreshCw } from 'lucide-react'

const CATEGORIES = ['Groceries', 'Beverages', 'Snacks', 'Dairy', 'Staples', 'Other']

function Field({ label, id, required, ...props }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
      <Input id={id} {...props} />
    </div>
  )
}

// ─── Seller Form ──────────────────────────────────────────────────────────────
function SellerForm({ onCreated }) {
  const empty = { name: '', phone: '', email: '', lat: '', lng: '', city: '', state: '', pincode: '', gstNumber: '' }
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSuccess(null)
    try {
      const res = await fetch('/api/v1/sellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create seller')
      setSuccess(`Seller "${data.data.name}" created! (ID: ${data.data.sellerId})`)
      setForm(empty)
      onCreated()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const isValid = form.name && form.phone && form.lat && form.lng

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name" id="s-name" value={form.name} onChange={set('name')} placeholder="Amul Seller" required />
        <Field label="Phone"     id="s-phone"  value={form.phone}     onChange={set('phone')}     placeholder="9800000004" required />
        <Field label="Email"     id="s-email"  value={form.email}     onChange={set('email')}     placeholder="amul@seller.com" type="email" />
        <Field label="Latitude"  id="s-lat"    value={form.lat}       onChange={set('lat')}       placeholder="22.5726" type="number" step="any" required />
        <Field label="Longitude" id="s-lng"    value={form.lng}       onChange={set('lng')}       placeholder="88.3639" type="number" step="any" required />
        <Field label="City"      id="s-city"   value={form.city}      onChange={set('city')}      placeholder="Kolkata" />
        <Field label="State"     id="s-state"  value={form.state}     onChange={set('state')}     placeholder="West Bengal" />
        <Field label="Pincode"   id="s-pin"    value={form.pincode}   onChange={set('pincode')}   placeholder="700001" />
        <Field label="GST No."   id="s-gst"    value={form.gstNumber} onChange={set('gstNumber')} placeholder="19AAACA..." />
      </div>
      {error   && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert variant="success"><CheckCircle2 className="h-4 w-4" /><AlertDescription>{success}</AlertDescription></Alert>}
      <Button type="submit" className="w-full" disabled={!isValid || loading}>
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</> : 'Add Seller'}
      </Button>
    </form>
  )
}

// ─── Customer Form ────────────────────────────────────────────────────────────
function CustomerForm({ onCreated }) {
  const empty = { name: '', phone: '', email: '', lat: '', lng: '', city: '', state: '', pincode: '' }
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSuccess(null)
    try {
      const res = await fetch('/api/v1/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create customer')
      setSuccess(`Customer "${data.data.name}" created! (ID: ${data.data.customerId})`)
      setForm(empty)
      onCreated()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const isValid = form.name && form.phone && form.lat && form.lng

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Store Name" id="c-name" value={form.name} onChange={set('name')} placeholder="Sharma Kirana Store" required />
        <Field label="Phone"       id="c-phone" value={form.phone}      onChange={set('phone')}      placeholder="9847000004" required />
        <Field label="Email"       id="c-email" value={form.email}      onChange={set('email')}      placeholder="sharma@store.com" type="email" />
        <Field label="Latitude"    id="c-lat"   value={form.lat}        onChange={set('lat')}        placeholder="28.6139" type="number" step="any" required />
        <Field label="Longitude"   id="c-lng"   value={form.lng}        onChange={set('lng')}        placeholder="77.2090" type="number" step="any" required />
        <Field label="City"        id="c-city"  value={form.city}       onChange={set('city')}       placeholder="New Delhi" />
        <Field label="State"       id="c-state" value={form.state}      onChange={set('state')}      placeholder="Delhi" />
        <Field label="Pincode"     id="c-pin"   value={form.pincode}    onChange={set('pincode')}    placeholder="110001" />
      </div>
      {error   && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert variant="success"><CheckCircle2 className="h-4 w-4" /><AlertDescription>{success}</AlertDescription></Alert>}
      <Button type="submit" className="w-full" disabled={!isValid || loading}>
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</> : 'Add Customer'}
      </Button>
    </form>
  )
}

// ─── Product Form ─────────────────────────────────────────────────────────────
function ProductForm({ sellers, onCreated }) {
  const empty = { sellerId: '', name: '', description: '', category: 'Other', sellingPrice: '', weight: '', length: '', width: '', height: '', stockQuantity: '' }
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setSelect = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSuccess(null)
    try {
      const res = await fetch('/api/v1/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create product')
      setSuccess(`Product "${data.data.name}" created! (ID: ${data.data.productId})`)
      setForm(empty)
      onCreated()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const isValid = form.sellerId && form.name && form.sellingPrice && form.weight && form.length && form.width && form.height

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Seller<span className="text-destructive ml-0.5">*</span></Label>
          <Select value={form.sellerId} onValueChange={setSelect('sellerId')}>
            <SelectTrigger><SelectValue placeholder="Assign to seller…" /></SelectTrigger>
            <SelectContent>
              {sellers.map((s) => <SelectItem key={s.sellerId} value={s.sellerId}>{s.name} ({s.sellerId})</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2 space-y-1.5">
          <Field label="Product Name" id="p-name" value={form.name} onChange={set('name')} placeholder="Amul Butter 500g" required />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Field label="Description" id="p-desc" value={form.description} onChange={set('description')} placeholder="Optional description" />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={setSelect('category')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Field label="Selling Price (₹)" id="p-price"  value={form.sellingPrice}  onChange={set('sellingPrice')}  placeholder="120" type="number" min="0" required />
        <Field label="Weight (kg)"        id="p-weight" value={form.weight}         onChange={set('weight')}         placeholder="0.5" type="number" min="0" step="any" required />
        <Field label="Stock Qty"          id="p-stock"  value={form.stockQuantity}  onChange={set('stockQuantity')}  placeholder="1000" type="number" min="0" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs uppercase tracking-wide text-muted-foreground">Dimensions (cm)</Label>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Length" id="p-l" value={form.length} onChange={set('length')} placeholder="20" type="number" min="0" step="any" required />
          <Field label="Width"  id="p-w" value={form.width}  onChange={set('width')}  placeholder="10" type="number" min="0" step="any" required />
          <Field label="Height" id="p-h" value={form.height} onChange={set('height')} placeholder="5"  type="number" min="0" step="any" required />
        </div>
      </div>
      {error   && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert variant="success"><CheckCircle2 className="h-4 w-4" /><AlertDescription>{success}</AlertDescription></Alert>}
      <Button type="submit" className="w-full" disabled={!isValid || loading}>
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</> : 'Add Product'}
      </Button>
    </form>
  )
}

// ─── Entity List ──────────────────────────────────────────────────────────────
function EntityList({ items, renderItem, empty }) {
  if (!items) return <p className="text-sm text-muted-foreground py-4 text-center"><Loader2 className="h-4 w-4 animate-spin inline mr-1" />Loading…</p>
  if (items.length === 0) return <p className="text-sm text-muted-foreground py-4 text-center">{empty}</p>
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="rounded-lg border bg-muted/30 px-3 py-2.5 text-sm">
          {renderItem(item)}
        </li>
      ))}
    </ul>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ManageEntities() {
  const [sellers, setSellers] = useState(null)
  const [customers, setCustomers] = useState(null)
  const [products, setProducts] = useState(null)

  const fetchSellers   = useCallback(() => fetch('/api/v1/sellers').then(r => r.json()).then(d => setSellers(d.data || [])).catch(() => setSellers([])), [])
  const fetchCustomers = useCallback(() => fetch('/api/v1/customers').then(r => r.json()).then(d => setCustomers(d.data || [])).catch(() => setCustomers([])), [])
  const fetchProducts  = useCallback(() => fetch('/api/v1/products').then(r => r.json()).then(d => setProducts(d.data || [])).catch(() => setProducts([])), [])

  useEffect(() => { fetchSellers(); fetchCustomers(); fetchProducts() }, [fetchSellers, fetchCustomers, fetchProducts])

  return (
    <Tabs defaultValue="sellers">
      <TabsList>
        <TabsTrigger value="sellers"   className="gap-1.5"><Store    className="h-3.5 w-3.5" />Sellers</TabsTrigger>
        <TabsTrigger value="customers" className="gap-1.5"><Users    className="h-3.5 w-3.5" />Customers</TabsTrigger>
        <TabsTrigger value="products"  className="gap-1.5"><Package  className="h-3.5 w-3.5" />Products</TabsTrigger>
      </TabsList>

      {/* ── Sellers ── */}
      <TabsContent value="sellers">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Store className="h-4 w-4 text-primary" />New Seller</CardTitle>
              <CardDescription>Register a new seller on the platform.</CardDescription>
            </CardHeader>
            <CardContent><SellerForm onCreated={fetchSellers} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">All Sellers {sellers && <Badge variant="secondary" className="ml-1">{sellers.length}</Badge>}</CardTitle>
                <Button variant="ghost" size="icon" onClick={fetchSellers}><RefreshCw className="h-4 w-4" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              <EntityList
                items={sellers}
                empty="No sellers yet."
                renderItem={(s) => (
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{s.name}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{s.address?.city}{s.address?.state ? `, ${s.address.state}` : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className="text-xs">{s.sellerId}</Badge>
                      <p className="text-muted-foreground text-xs mt-1">{s.phone}</p>
                    </div>
                  </div>
                )}
              />
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ── Customers ── */}
      <TabsContent value="customers">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4 text-primary" />New Customer</CardTitle>
              <CardDescription>Register a new Kirana store customer.</CardDescription>
            </CardHeader>
            <CardContent><CustomerForm onCreated={fetchCustomers} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">All Customers {customers && <Badge variant="secondary" className="ml-1">{customers.length}</Badge>}</CardTitle>
                <Button variant="ghost" size="icon" onClick={fetchCustomers}><RefreshCw className="h-4 w-4" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              <EntityList
                items={customers}
                empty="No customers yet."
                renderItem={(c) => (
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{c.address?.city}{c.address?.state ? `, ${c.address.state}` : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className="text-xs">{c.customerId}</Badge>
                      <p className="text-muted-foreground text-xs mt-1">{c.phone}</p>
                    </div>
                  </div>
                )}
              />
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ── Products ── */}
      <TabsContent value="products">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Package className="h-4 w-4 text-primary" />New Product</CardTitle>
              <CardDescription>Add a product and link it to a seller.</CardDescription>
            </CardHeader>
            <CardContent><ProductForm sellers={sellers || []} onCreated={fetchProducts} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">All Products {products && <Badge variant="secondary" className="ml-1">{products.length}</Badge>}</CardTitle>
                <Button variant="ghost" size="icon" onClick={fetchProducts}><RefreshCw className="h-4 w-4" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              <EntityList
                items={products}
                empty="No products yet."
                renderItem={(p) => (
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{p.sellerId} · {p.category}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className="text-xs">{p.productId}</Badge>
                      <p className="text-muted-foreground text-xs mt-1">₹{p.sellingPrice} · {p.attributes?.weight}kg</p>
                    </div>
                  </div>
                )}
              />
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  )
}
