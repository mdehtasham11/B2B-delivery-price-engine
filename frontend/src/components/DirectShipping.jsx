import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Warehouse, AlertCircle, RefreshCw } from 'lucide-react'
import ResultCard from './ResultCard'
import { useEntities, DELIVERY_SPEEDS } from '@/lib/useEntities'

export default function DirectShipping() {
  const {
    sellerOptions, customerOptions, productOptions, warehouseOptions,
    loading: entitiesLoading, error: entitiesError, refetch,
  } = useEntities()

  const [form, setForm] = useState({
    sellerId: '', productId: '', customerId: '', warehouseId: '', deliverySpeed: '',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const filteredProducts = form.sellerId
    ? productOptions.filter((p) => p.sellerId === form.sellerId)
    : productOptions

  const handleSellerChange = (val) => {
    setForm((f) => ({ ...f, sellerId: val, productId: '' }))
    setResult(null); setError(null)
  }

  const set = (key) => (val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setResult(null); setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setResult(null)
    try {
      const params = new URLSearchParams({
        sellerId: form.sellerId,
        productId: form.productId,
        customerId: form.customerId,
        warehouseId: form.warehouseId,
        deliverySpeed: form.deliverySpeed,
      })
      const res = await fetch(`/api/v1/shipping-charge?${params}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Request failed')
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isValid = Object.values(form).every(Boolean)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Warehouse className="h-5 w-5 text-primary" />
                Direct Shipping
              </CardTitle>
              <CardDescription>
                Specify an exact warehouse to calculate the delivery charge from.
              </CardDescription>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={refetch} title="Refresh lists">
              <RefreshCw className={`h-4 w-4 ${entitiesLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Seller</Label>
              <Select value={form.sellerId} onValueChange={handleSellerChange} disabled={entitiesLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={entitiesLoading ? 'Loading sellers…' : 'Select a seller…'} />
                </SelectTrigger>
                <SelectContent>
                  {sellerOptions.length === 0 && !entitiesLoading ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No sellers yet — add one in Manage.</div>
                  ) : (
                    sellerOptions.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select value={form.productId} onValueChange={set('productId')} disabled={!form.sellerId || entitiesLoading}>
                <SelectTrigger><SelectValue placeholder={form.sellerId ? 'Select a product…' : 'Select a seller first'} /></SelectTrigger>
                <SelectContent>
                  {filteredProducts.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No products for this seller.</div>
                  ) : (
                    filteredProducts.map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Warehouse</Label>
              <Select value={form.warehouseId} onValueChange={set('warehouseId')} disabled={entitiesLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={entitiesLoading ? 'Loading warehouses…' : 'Select a warehouse…'} />
                </SelectTrigger>
                <SelectContent>
                  {warehouseOptions.length === 0 && !entitiesLoading ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No warehouses available.</div>
                  ) : (
                    warehouseOptions.map((w) => <SelectItem key={w.id} value={w.id}>{w.label}</SelectItem>)
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Customer</Label>
              <Select value={form.customerId} onValueChange={set('customerId')} disabled={entitiesLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={entitiesLoading ? 'Loading customers…' : 'Select a customer…'} />
                </SelectTrigger>
                <SelectContent>
                  {customerOptions.length === 0 && !entitiesLoading ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No customers yet — add one in Manage.</div>
                  ) : (
                    customerOptions.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Delivery Speed</Label>
              <Select value={form.deliverySpeed} onValueChange={set('deliverySpeed')}>
                <SelectTrigger><SelectValue placeholder="Select delivery speed…" /></SelectTrigger>
                <SelectContent>
                  {DELIVERY_SPEEDS.map((d) => <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {entitiesError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Could not load dropdown data: {entitiesError}</AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={!isValid || loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Calculating…</> : 'Get Shipping Quote'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        {result ? (
          <ResultCard result={result} />
        ) : (
          <div className="flex h-full min-h-[200px] items-center justify-center rounded-xl border border-dashed text-muted-foreground text-sm">
            Fill in the form to see a shipping quote
          </div>
        )}
      </div>
    </div>
  )
}
