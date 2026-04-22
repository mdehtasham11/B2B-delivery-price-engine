import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Package, Truck, Zap, MapPin, IndianRupee } from 'lucide-react'

const transportIcon = {
  Aeroplane: '✈️',
  Truck: '🚛',
  'Mini Van': '🚐',
}

const transportVariant = {
  Aeroplane: 'info',
  Truck: 'warning',
  'Mini Van': 'success',
}

export default function ResultCard({ result }) {
  if (!result) return null

  const {
    shippingCharge,
    transport,
    distanceKm,
    deliverySpeed,
    chargeableWeight,
    breakdown,
    nearestWarehouse,
  } = result

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-muted-foreground font-medium">
          <IndianRupee className="h-4 w-4" />
          Shipping Quote
        </CardTitle>
        <div className="flex items-end gap-1">
          <span className="text-4xl font-bold text-foreground">₹{shippingCharge?.toFixed(2)}</span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge variant={transportVariant[transport] ?? 'secondary'}>
            {transportIcon[transport] ?? '📦'} {transport}
          </Badge>
          <Badge variant={deliverySpeed === 'express' ? 'destructive' : 'secondary'}>
            <Zap className="h-3 w-3 mr-1" />
            {deliverySpeed?.charAt(0).toUpperCase() + deliverySpeed?.slice(1)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>Distance</span>
          </div>
          <span className="font-medium text-right">{distanceKm} km</span>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Package className="h-4 w-4 shrink-0" />
            <span>Chargeable Wt.</span>
          </div>
          <span className="font-medium text-right">{chargeableWeight} kg</span>
        </div>

        {nearestWarehouse && (
          <>
            <Separator />
            <div className="text-sm space-y-1">
              <p className="font-medium flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-muted-foreground" />
                Nearest Warehouse
              </p>
              <p className="text-muted-foreground pl-6">{nearestWarehouse.warehouseName ?? nearestWarehouse.warehouseId}</p>
            </div>
          </>
        )}

        {breakdown && (
          <>
            <Separator />
            <div className="text-sm space-y-1.5">
              <p className="font-medium text-muted-foreground uppercase text-xs tracking-wide">Breakdown</p>
              {Object.entries(breakdown).map(([key, val]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-medium">₹{Number(val).toFixed(2)}</span>
                </div>
              ))}
              <Separator className="my-1" />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>₹{shippingCharge?.toFixed(2)}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
