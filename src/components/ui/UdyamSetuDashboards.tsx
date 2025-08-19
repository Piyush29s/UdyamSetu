"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import type { LucideIcon } from "lucide-react";
import {
  MapPin,
  Package,
  ShoppingCart,
  Truck,
  Search,
  Clock,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
  XCircle,
  Settings,
  Bell,
  Route,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// --- Types ---
export type Product = {
  id: number;
  name: string;
  supplier: string;
  location: "Okhla" | "Bawana" | "Narela" | "Mayapuri" | "Patparganj" | string;
  stock: number;
  price: number;
};

export type Order = {
  id: string;
  product: string;
  qty: number;
  buyer: string;
  pickup: string;
  drop: string;
  status: "Pending" | "Accepted" | "Rejected" | "On the way" | "Delivered";
  assignedTo: string | null;
  eta: string;
};

// --- Mock Data ---
const initialProducts: Product[] = [
  { id: 1, name: "Corrugated Boxes", supplier: "Okhla Pack Co.", location: "Okhla", stock: 120, price: 18 },
  { id: 2, name: "PET Bottles", supplier: "Bawana Plastics", location: "Bawana", stock: 40, price: 6 },
  { id: 3, name: "Steel Fasteners", supplier: "Narela Metals", location: "Narela", stock: 12, price: 3 },
  { id: 4, name: "Printed Labels", supplier: "Mayapuri Prints", location: "Mayapuri", stock: 300, price: 1.5 },
  { id: 5, name: "PVC Pipes", supplier: "Patparganj Polymer", location: "Patparganj", stock: 75, price: 35 },
];

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    product: "Corrugated Boxes",
    qty: 50,
    buyer: "Rohini Foods Pvt Ltd",
    pickup: "Okhla Phase II",
    drop: "Rohini Sec-15",
    status: "Pending",
    assignedTo: null,
    eta: "—",
  },
];

const salesData = [
  { day: "Mon", orders: 12 },
  { day: "Tue", orders: 16 },
  { day: "Wed", orders: 10 },
  { day: "Thu", orders: 22 },
  { day: "Fri", orders: 19 },
  { day: "Sat", orders: 25 },
  { day: "Sun", orders: 14 },
];

const stockPie = [
  { name: "Okhla", value: 320 },
  { name: "Bawana", value: 140 },
  { name: "Narela", value: 80 },
  { name: "Mayapuri", value: 310 },
  { name: "Patparganj", value: 160 },
];

// Utility: naive distance cost & ETA simulator (avoids known congestion zones)
const congestionZones = ["Okhla", "Bawana", "Gurugram", "Mayapuri"]; // treat as slow segments

function estimateRoute(from: string, to: string) {
  // Fake distance using string length; extra penalty for congestion zones
  const baseKm = Math.max(4, (from.length + to.length) % 18) + 5;
  const penalty = [from, to].some((p) => congestionZones.includes(p)) ? 1.35 : 1.0;
  const km = Math.round(baseKm * penalty);
  const etaMinutes = Math.round(km * (penalty > 1 ? 3.5 : 2.6));
  const cost = Math.round(km * (penalty > 1 ? 14 : 11));
  const avoided = congestionZones.filter((z) => [from, to].includes(z));
  return { km, etaMinutes, cost, avoided };
}

// --- UI Building Blocks ---
function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: React.ReactNode }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-muted">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-base font-semibold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

// --- Buyer Dashboard ---
function BuyerDashboard({ products, onPlaceOrder }: { products: Product[]; onPlaceOrder: (p: Product, qty: number) => void }) {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState<string>("All");
  const filtered = useMemo(() => {
    return products.filter((p) =>
      (loc === "All" || p.location === loc) &&
      (q.trim() === "" ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.supplier.toLowerCase().includes(q.toLowerCase()))
    );
  }, [q, loc, products]);

  const buyerLocation = "Rohini";

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Stat icon={Package} label="Available SKUs" value={products.length} />
        <Stat icon={ShoppingCart} label="Cart Items" value={"0"} />
        <Stat icon={Clock} label="Avg ETA" value="~6–18 hrs" />
        <Stat icon={Bell} label="Live Alerts" value="2" />
      </div>

      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Find Supplies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search by product or supplier"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div>
              <Label className="text-xs">Supplier Location</Label>
              <Select value={loc} onValueChange={setLoc}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "All",
                    "Okhla",
                    "Bawana",
                    "Narela",
                    "Patparganj",
                    "Mayapuri",
                  ].map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="w-full">Apply Filters</Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((p) => {
              const route = estimateRoute(p.location, buyerLocation);
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="rounded-2xl h-full">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{p.name}</CardTitle>
                        {p.stock < 20 ? (
                          <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3"/> Low</Badge>
                        ) : (
                          <Badge variant="secondary">In Stock</Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{p.supplier} • {p.location}</div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm flex items-center gap-2"><IndianRupee className="h-4 w-4"/> {p.price}/unit</div>
                      <div className="text-xs flex items-center gap-2"><Route className="h-4 w-4"/> {route.km} km • ETA {route.etaMinutes} min • ₹{route.cost}
                        {route.avoided.length > 0 && (
                          <span className="ml-2 text-[11px] text-muted-foreground">avoiding {route.avoided.join(", ")}</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => onPlaceOrder(p, 10)}>Buy 10</Button>
                        <Button size="sm" variant="secondary" onClick={() => onPlaceOrder(p, 50)}>Buy 50</Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Live Delivery Tracking</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <div className="h-64 rounded-xl border flex items-center justify-center text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 mr-1"/> Map preview (mock)
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">Recent Updates</div>
            <div className="text-xs space-y-1">
              <div>• Order ORD-1001 left Okhla hub</div>
              <div>• Rerouting to avoid Mayapuri congestion</div>
              <div>• ETA updated: 5:30 PM</div>
            </div>
            <Button variant="outline" size="sm" className="mt-2">Enable Alerts</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Seller Dashboard ---
function SellerDashboard({ products, setProducts, orders, setOrders }: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
  const [pooling, setPooling] = useState(true);
  const [newSku, setNewSku] = useState<Product>({ id: 0, name: "", supplier: "My Unit", location: "Okhla", stock: 0, price: 0 });

  const addSku = () => {
  if (!newSku.name) return;

  setProducts((prev) => [
    ...prev,
    { 
        ...newSku,
      id: Math.max.apply(null, [0, ...prev.map((p) => p.id)]) + 1, 
      
    },
  ]);

  setNewSku({ id: 0, name: "", supplier: "My Unit", location: "Okhla", stock: 0, price: 0 });
};

  const acceptOrder = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "Accepted" } : o)));
  };
  const rejectOrder = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "Rejected" } : o)));
  };

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Stat icon={Package} label="Total SKUs" value={products.length} />
        <Stat icon={AlertTriangle} label="Low Stock" value={products.filter(p=>p.stock<20).length} />
        <Stat icon={Truck} label="Open Orders" value={orders.filter(o=>o.status!=="Delivered" && o.status!=="Rejected").length} />
        <Stat icon={IndianRupee} label="Today's Revenue" value="₹42,580" />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="rounded-2xl md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Inventory</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.location}</TableCell>
                    <TableCell className="text-right">{p.stock} {p.stock < 20 && (<Badge variant="destructive" className="ml-2">Low</Badge>)}</TableCell>
                    <TableCell className="text-right">₹{p.price}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell>
                    <Input placeholder="New SKU name" value={newSku.name} onChange={(e)=>setNewSku({...newSku, name:e.target.value})} />
                  </TableCell>
                  <TableCell>
                    <Select value={newSku.location} onValueChange={(v)=>setNewSku({...newSku, location:v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Okhla','Bawana','Narela','Patparganj','Mayapuri'].map((l)=>(<SelectItem key={l} value={l}>{l}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Input type="number" className="text-right" value={newSku.stock} onChange={(e)=>setNewSku({...newSku, stock:Number(e.target.value)})} />
                  </TableCell>
                  <TableCell className="text-right flex items-center gap-2 justify-end">
                    <Input type="number" className="w-28 text-right" value={newSku.price} onChange={(e)=>setNewSku({...newSku, price:Number(e.target.value)})} />
                    <Button size="sm" onClick={addSku}>Add</Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-lg">Pooling / Transport Share</CardTitle></CardHeader>
            <CardContent className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Enable vehicle pooling</div>
                <div className="text-xs text-muted-foreground">Reduce cost by auto clubbing nearby orders</div>
              </div>
              <Switch checked={pooling} onCheckedChange={setPooling} />
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-lg">Sales (Last 7 days)</CardTitle></CardHeader>
            <CardContent className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="rounded-2xl md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Orders</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>{o.id}</TableCell>
                    <TableCell>{o.product}</TableCell>
                    <TableCell>{o.qty}</TableCell>
                    <TableCell>
                      {o.status === "Accepted" && <Badge className="gap-1" variant="secondary"><CheckCircle2 className="h-3 w-3"/>Accepted</Badge>}
                      {o.status === "Pending" && <Badge className="gap-1"><Clock className="h-3 w-3"/>Pending</Badge>}
                      {o.status === "Rejected" && <Badge className="gap-1" variant="destructive"><XCircle className="h-3 w-3"/>Rejected</Badge>}
                      {o.status === "On the way" && <Badge className="gap-1" variant="secondary"><Truck className="h-3 w-3"/>On the way</Badge>}
                      {o.status === "Delivered" && <Badge className="gap-1" variant="secondary"><CheckCircle2 className="h-3 w-3"/>Delivered</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" variant="secondary" onClick={()=>acceptOrder(o.id)}>Accept</Button>
                        <Button size="sm" variant="destructive" onClick={()=>rejectOrder(o.id)}>Reject</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Stock by Hub</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stockPie} dataKey="value" nameKey="name" outerRadius={80} label />
                <Legend />
                {stockPie.map((_, i) => (
                  <Cell key={i} />
                ))}
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- Delivery Dashboard ---
function DeliveryDashboard({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const myName = "Rider-27";

  const assigned = useMemo(() => orders.filter(o => (o.status === "Accepted" || o.status === "On the way") && (!o.assignedTo || o.assignedTo === myName)), [orders]);

  const startDelivery = (o: Order) => {
    const route = estimateRoute("Okhla", "Rohini");
    setActiveId(o.id);
    setOrders(prev => prev.map(x => x.id === o.id ? { ...x, assignedTo: myName, status: "On the way", eta: `${Math.ceil(route.etaMinutes/60)}h ${route.etaMinutes%60}m` } : x));
  };

  const markDelivered = (o: Order) => {
    setActiveId(null);
    setOrders(prev => prev.map(x => x.id === o.id ? { ...x, status: "Delivered", eta: "0m" } : x));
  };

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Stat icon={Truck} label="Assigned" value={assigned.length} />
        <Stat icon={Clock} label="Avg ETA" value="~90 min" />
        <Stat icon={Route} label="Optimized Routes" value="ON" />
        <Stat icon={IndianRupee} label="Today's Earnings" value="₹1,920" />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="rounded-2xl md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Stops & Navigation</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="h-64 rounded-xl border flex items-center justify-center text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 mr-1"/> Map preview (mock)
            </div>
            {activeId ? (
              <div className="text-sm">
                <div className="font-medium">Active: {activeId}</div>
                <ul className="mt-2 text-xs list-disc ml-4">
                  <li>Pickup at Okhla Hub</li>
                  <li>Avoid Bawana & Mayapuri congestion</li>
                  <li>Drop at Rohini Sec-15</li>
                </ul>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">Start a delivery to see steps.</div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-lg">My Deliveries</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {assigned.length === 0 && (
              <div className="text-xs text-muted-foreground">No assignments yet.</div>
            )}
            {orders.map((o) => (
              <div key={o.id} className="border rounded-xl p-3 flex items-center justify-between">
                <div className="text-sm">
                  <div className="font-medium">{o.id} • {o.product}</div>
                  <div className="text-xs text-muted-foreground">{o.pickup} → {o.drop}</div>
                </div>
                <div className="flex items-center gap-2">
                  {o.status !== "Delivered" ? (
                    <>
                      {o.status === "On the way" ? (
                        <Button size="sm" onClick={() => markDelivered(o)}>Mark Delivered</Button>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => startDelivery(o)}>Start</Button>
                      )}
                    </>
                  ) : (
                    <Badge variant="secondary" className="gap-1"><CheckCircle2 className="h-3 w-3"/>Delivered</Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// --- Root App with Role Tabs ---
export default function UdyamSetuDashboards() {
  const [role, setRole] = useState("buyer");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  const placeOrder = (product: Product, qty: number) => {
    const id = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id,
      product: product.name,
      qty,
      buyer: "My MSME",
      pickup: `${product.location} Hub`,
      drop: "Rohini Sec-15",
      status: "Pending",
      assignedTo: null,
      eta: "—",
    };
    setOrders((prev) => [newOrder, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <header className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="h-6 w-6" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">UdyamSetu</h1>
            <Badge variant="secondary" className="ml-2">AI Logistics & Inventory</Badge>
          </div>
          <Button variant="ghost" className="gap-2 text-sm"><Settings className="h-4 w-4"/> Settings</Button>
        </div>
        <div className="text-xs text-muted-foreground mt-1">Optimized for Delhi MSME hubs: Okhla • Bawana • Narela • Patparganj • Mayapuri</div>
      </header>

      <main className="max-w-6xl mx-auto">
        <Tabs value={role} onValueChange={setRole}>
          <TabsList className="grid grid-cols-3 w-full rounded-2xl">
            <TabsTrigger value="buyer" className="rounded-xl">Buyer</TabsTrigger>
            <TabsTrigger value="seller" className="rounded-xl">Seller</TabsTrigger>
            <TabsTrigger value="delivery" className="rounded-xl">Delivery</TabsTrigger>
          </TabsList>

          <div className="mt-4">
            <TabsContent value="buyer">
              <BuyerDashboard products={products} onPlaceOrder={placeOrder} />
            </TabsContent>
            <TabsContent value="seller">
              <SellerDashboard products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} />
            </TabsContent>
            <TabsContent value="delivery">
              <DeliveryDashboard orders={orders} setOrders={setOrders} />
            </TabsContent>
          </div>
        </Tabs>
      </main>

      <footer className="max-w-6xl mx-auto mt-10 text-xs text-muted-foreground">
        Built as a demo — replace mocked maps & data with live APIs (traffic heatmaps, GPS, GST invoicing, UPI payouts).
      </footer>
    </div>
  );
}
