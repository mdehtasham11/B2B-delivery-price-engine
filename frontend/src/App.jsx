import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Package2, Calculator, Warehouse, Navigation, Settings2 } from 'lucide-react'
import ShippingCalculator from './components/ShippingCalculator'
import DirectShipping from './components/DirectShipping'
import WarehouseFinder from './components/WarehouseFinder'
import ManageEntities from './components/ManageEntities'

function HealthBadge() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    fetch('/health')
      .then((r) => r.ok ? setStatus('online') : setStatus('error'))
      .catch(() => setStatus('offline'))
  }, [])

  const map = {
    checking: { variant: 'secondary', dot: 'bg-gray-400', label: 'Checking…' },
    online:   { variant: 'success',   dot: 'bg-emerald-500 animate-pulse', label: 'API Online' },
    offline:  { variant: 'destructive', dot: 'bg-red-500', label: 'API Offline' },
    error:    { variant: 'warning',   dot: 'bg-amber-500', label: 'API Error' },
  }

  const { variant, dot, label } = map[status]

  return (
    <Badge variant={variant} className="gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </Badge>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Package2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-none">B2B Delivery Pricing</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Kirana Store Shipping Engine</p>
            </div>
          </div>
          <HealthBadge />
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Shipping Calculator</h2>
          <p className="text-muted-foreground mt-1">
            Calculate delivery charges from sellers to Kirana stores across India.
          </p>
        </div>

        {/* Pricing info strip */}
        <div className="mb-6 grid grid-cols-3 gap-3 text-center text-sm">
          {[
            { icon: '✈️', mode: 'Aeroplane', range: '≥ 500 km', rate: '₹1 / km / kg' },
            { icon: '🚛', mode: 'Truck',     range: '100–499 km', rate: '₹2 / km / kg' },
            { icon: '🚐', mode: 'Mini Van',  range: '< 100 km', rate: '₹3 / km / kg' },
          ].map(({ icon, mode, range, rate }) => (
            <div key={mode} className="rounded-lg border bg-card p-3">
              <div className="text-xl">{icon}</div>
              <div className="font-semibold mt-1">{mode}</div>
              <div className="text-muted-foreground text-xs">{range}</div>
              <div className="text-primary font-medium text-xs mt-0.5">{rate}</div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="calculate">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="calculate" className="flex items-center gap-1.5">
              <Calculator className="h-3.5 w-3.5" />
              Calculate
            </TabsTrigger>
            <TabsTrigger value="direct" className="flex items-center gap-1.5">
              <Warehouse className="h-3.5 w-3.5" />
              Direct
            </TabsTrigger>
            <TabsTrigger value="warehouse" className="flex items-center gap-1.5">
              <Navigation className="h-3.5 w-3.5" />
              Find Warehouse
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-1.5">
              <Settings2 className="h-3.5 w-3.5" />
              Manage
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calculate">
            <ShippingCalculator />
          </TabsContent>
          <TabsContent value="direct">
            <DirectShipping />
          </TabsContent>
          <TabsContent value="warehouse">
            <WarehouseFinder />
          </TabsContent>
          <TabsContent value="manage">
            <ManageEntities />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="mt-16 border-t py-6 text-center text-xs text-muted-foreground">
        B2B Delivery Pricing Engine · Express +₹1.2/kg · Standard +₹10 base
      </footer>
    </div>
  )
}
