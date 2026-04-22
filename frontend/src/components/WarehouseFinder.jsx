import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2, MapPin, AlertCircle, Navigation, RefreshCw } from 'lucide-react'
import { useEntities } from '@/lib/useEntities'

export default function WarehouseFinder() {
  const {
    sellerOptions, productOptions,
    loading: entitiesLoading, error: entitiesError, refetch,
  } = useEntities()

  const [form, setForm] = useState({ sellerId: '', productId: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const filteredProducts = form.sellerId
    ? productOptions.filter((p) => p.sellerId === form.sellerId)
    : productOptions

  const handleSellerChange = (val) => {
    setForm({ sellerId: val, productId: '' })
    setResult(null); setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setResult(null)
    try {
      const params = new URLSearchParams({ sellerId: form.sellerId, productId: form.productId })
      const res = await fetch(`/api/v1/warehouse/nearest?${params}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Request failed')
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isValid = form.sellerId && form.productId

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-primary" />
                Find Nearest Warehouse
              </CardTitle>
              <CardDescription>
                Locate the closest operational warehouse to a seller's location.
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
              <Select
                value={form.productId}
                onValueChange={(val) => { setForm((f) => ({ ...f, productId: val })); setResult(null); setError(null) }}
                disabled={!form.sellerId || entitiesLoading}
              >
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
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Searching…</> : 'Find Nearest Warehouse'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        {result ? (
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base text-muted-foreground font-medium">
                <MapPin className="h-4 w-4" />
                Nearest Warehouse
              </CardTitle>
              <div className="text-2xl font-bold">{result.warehouseName}</div>
              <Badge variant="info" className="w-fit">{result.warehouseId}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <span className="text-muted-foreground">Distance</span>
                <span className="font-semibold text-right">{result.distanceKm} km</span>

                {result.warehouseLocation && (
                  <>
                    <span className="text-muted-foreground">Latitude</span>
                    <span className="font-medium text-right">{result.warehouseLocation.lat}</span>
                    <span className="text-muted-foreground">Longitude</span>
                    <span className="font-medium text-right">{result.warehouseLocation.long ?? result.warehouseLocation.lng}</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex h-full min-h-[200px] items-center justify-center rounded-xl border border-dashed text-muted-foreground text-sm">
            Select a seller and product to find the nearest warehouse
          </div>
        )}
      </div>
    </div>
  )
}
