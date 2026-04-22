import { useCallback, useEffect, useState } from 'react'

const fetchList = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  const json = await res.json()
  return json.data || []
}

const sellerLabel = (s) => {
  const city = s.address?.city
  return city ? `${s.name} — ${city}` : s.name
}

const customerLabel = (c) => {
  const city = c.address?.city
  const state = c.address?.state
  const loc = [city, state].filter(Boolean).join(', ')
  return loc ? `${c.name} — ${loc}` : c.name
}

const productLabel = (p) => p.name

const warehouseLabel = (w) => {
  const city = w.address?.city || w.location?.city
  return city ? `${w.name || w.warehouseId} — ${city}` : (w.name || w.warehouseId)
}

/**
 * Live-fetched dropdown options from the backend.
 * Returns raw arrays + pre-shaped { id, label, sellerId? } option lists.
 */
export function useEntities() {
  const [sellers, setSellers]       = useState([])
  const [customers, setCustomers]   = useState([])
  const [products, setProducts]     = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [s, c, p, w] = await Promise.all([
        fetchList('/api/v1/sellers'),
        fetchList('/api/v1/customers'),
        fetchList('/api/v1/products'),
        fetchList('/api/v1/warehouse').catch(() => []),
      ])
      setSellers(s)
      setCustomers(c)
      setProducts(p)
      setWarehouses(w)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refetch() }, [refetch])

  const sellerOptions    = sellers.map((s)    => ({ id: s.sellerId,    label: sellerLabel(s) }))
  const customerOptions  = customers.map((c)  => ({ id: c.customerId,  label: customerLabel(c) }))
  const productOptions   = products.map((p)   => ({ id: p.productId,   sellerId: p.sellerId, label: productLabel(p) }))
  const warehouseOptions = warehouses.map((w) => ({ id: w.warehouseId, label: warehouseLabel(w) }))

  return {
    sellers, customers, products, warehouses,
    sellerOptions, customerOptions, productOptions, warehouseOptions,
    loading, error, refetch,
  }
}

export const DELIVERY_SPEEDS = [
  { id: 'standard', label: 'Standard' },
  { id: 'express',  label: 'Express' },
]
