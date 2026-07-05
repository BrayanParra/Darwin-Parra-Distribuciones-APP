import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, ShoppingCart, Users, Package, FileText, Truck, ClipboardList,
  Plus, X, Trash2, Pencil, MapPin, Phone, AlertTriangle, CheckCircle2,
  Wallet, Scale, Boxes, ExternalLink, ArrowUpCircle, ArrowDownCircle, Copy
} from "lucide-react";
import { storage } from "./storage.js";


const C = {
  bg: "#FBF6ED",
  panel: "#FFFFFF",
  panelAlt: "#FFF9EF",
  border: "#E8DCC5",
  ink: "#3A2E22",
  inkDim: "#8A7860",
  gold: "#DEA83A",
  goldDark: "#B58024",
  goldBg: "#FBECC9",
  green: "#4F7A52",
  greenBg: "#E4EEE1",
  red: "#C1543D",
  redBg: "#F6E2DC",
};

const CIUDAD = "San Gil, Santander, Colombia";

function todayStr() { return new Date().toISOString().slice(0, 10); }
function fmtMoney(n) { return "$" + Math.round(n || 0).toLocaleString("es-CO"); }
function fmtDate(d) {
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}
function uid(prefix) { return prefix + Date.now() + Math.floor(Math.random() * 1000); }

function seedData() {
  const t = todayStr();
  return {
    productos: [
      { id: "p1", nombre: "Queso costeño", ventaPorPeso: true, precio: 14000, marcas: [{ nombre: "Único", stock: 22 }] },
      { id: "p2", nombre: "Queso de bloque entero", ventaPorPeso: false, precio: 13500, marcas: [{ nombre: "Colanta", stock: 18 }, { nombre: "Alquería", stock: 10 }, { nombre: "Propia", stock: 6 }] },
      { id: "p3", nombre: "Queso de bloque tajado", ventaPorPeso: false, precio: 9000, marcas: [{ nombre: "Único", stock: 25 }] },
      { id: "p4", nombre: "Queso de Onzaga", ventaPorPeso: false, precio: 12000, marcas: [{ nombre: "Único", stock: 15 }] },
      { id: "p5", nombre: "Requesón", ventaPorPeso: false, precio: 7000, marcas: [{ nombre: "Único", stock: 20 }] },
      { id: "p6", nombre: "Cuajada", ventaPorPeso: true, precio: 11000, marcas: [{ nombre: "Único", stock: 16 }] },
    ],
    clientes: [
      { id: "c1", nombre: "Tienda Doña Rosa", telefono: "317 555 0001", direccion: "Calle 10 #8-22, Centro", barrio: "Centro", saldo: 32000, historial: [{ id: "h1", fecha: t, tipo: "venta", monto: 32000, detalle: "Venta a crédito" }] },
      { id: "c2", nombre: "Restaurante El Fogón", telefono: "317 555 0002", direccion: "Carrera 11 #5-40, Malpaso", barrio: "Malpaso", saldo: 0, historial: [] },
      { id: "c3", nombre: "Minimercado La Feria", telefono: "317 555 0003", direccion: "Calle 14 #6-10, San Carlos", barrio: "San Carlos", saldo: 15000, historial: [{ id: "h2", fecha: t, tipo: "venta", monto: 15000, detalle: "Venta a crédito" }] },
    ],
    ventas: [],
    facturasPorPagar: [
      { id: "f1", proveedor: "Finca La Esperanza (leche)", concepto: "Compra de leche semanal", monto: 480000, fechaEmision: t, fechaVencimiento: t, pagada: false },
    ],
    pedidos: [],
  };
}

function Btn({ children, onClick, variant = "solid", style, ...rest }) {
  const base = {
    fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 15,
    padding: "11px 18px", borderRadius: 12, cursor: "pointer",
    display: "inline-flex", alignItems: "center", gap: 7, transition: "opacity .15s, transform .1s",
    border: "none", minHeight: 44,
  };
  const variants = {
    solid: { background: C.gold, color: "#fff" },
    green: { background: C.green, color: "#fff" },
    ghost: { background: C.panelAlt, color: C.ink, border: `2px solid ${C.border}` },
    danger: { background: C.redBg, color: C.red, border: `2px solid ${C.red}33` },
  };
  return (
    <button
      onClick={onClick}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.88)}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
      {...rest}
    >
      {children}
    </button>
  );
}

function Pill({ children, color, bg }) {
  return (
    <span style={{
      color, background: bg, fontFamily: "'Nunito', sans-serif", fontWeight: 800,
      fontSize: 12.5, padding: "4px 11px", borderRadius: 999, whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: C.panel, border: `2px solid ${C.border}`, borderRadius: 16, padding: 18, ...style }}>
      {children}
    </div>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#3A2E2299", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: C.panel, border: `2px solid ${C.border}`, borderRadius: 18, width: "100%", maxWidth: wide ? 620 : 460, padding: 24, maxHeight: "88vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Nunito', sans-serif", fontSize: 22, fontWeight: 800, color: C.ink, margin: 0 }}>{title}</h3>
          <X size={22} color={C.inkDim} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 13, color: C.inkDim, fontFamily: "'Nunito', sans-serif", fontWeight: 700 }}>{label}</label>
      <div style={{ marginTop: 5 }}>{children}</div>
    </div>
  );
}

const inputStyle = {
  width: "100%", background: C.panelAlt, border: `2px solid ${C.border}`, borderRadius: 10,
  padding: "11px 13px", color: C.ink, fontFamily: "'Nunito', sans-serif", fontSize: 15.5,
  outline: "none", boxSizing: "border-box", fontWeight: 600,
};

function buildMapsUrl(direcciones) {
  const addrs = direcciones.map((d) => encodeURIComponent(d + ", " + CIUDAD));
  if (addrs.length === 0) return null;
  if (addrs.length === 1) return `https://www.google.com/maps/search/?api=1&query=${addrs[0]}`;
  const origin = addrs[0];
  const destination = addrs[addrs.length - 1];
  const waypoints = addrs.slice(1, -1).join("|");
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
  if (waypoints) url += `&waypoints=${waypoints}`;
  return url;
}

export default function App() {
  const [data, setData] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("panel");
  const [modal, setModal] = useState(null);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get("darwinparra-data");
        setData(res ? JSON.parse(res.value) : seedData());
      } catch {
        setData(seedData());
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded || !data) return;
    (async () => {
      try {
        const res = await storage.set("darwinparra-data", JSON.stringify(data));
        setSaveError(!res);
      } catch {
        setSaveError(true);
      }
    })();
  }, [data, loaded]);

  if (!loaded || !data) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Package color={C.gold} size={32} />
      </div>
    );
  }

  const NAV = [
    { id: "panel", label: "Panel", icon: LayoutDashboard },
    { id: "ventas", label: "Ventas", icon: ShoppingCart },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "inventario", label: "Inventario", icon: Package },
    { id: "facturas", label: "Facturas", icon: FileText },
    { id: "rutas", label: "Rutas", icon: Truck },
    { id: "pedidos", label: "Pedidos", icon: ClipboardList },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Nunito', sans-serif", color: C.ink, paddingBottom: 40 }}>

      <div style={{ borderBottom: `2px solid ${C.border}`, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: C.bg, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: C.goldBg, border: `2px solid ${C.goldDark}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Package size={20} color={C.goldDark} />
          </div>
          <div>
            <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 20, fontWeight: 900, lineHeight: 1.1 }}>Darwin Parra</div>
            <div style={{ fontSize: 12.5, color: C.inkDim, fontWeight: 700 }}>Distribuciones · San Gil</div>
          </div>
        </div>
        {saveError && <Pill color={C.red} bg={C.redBg}>Sin conexión de guardado</Pill>}
      </div>

      <div style={{ display: "flex", gap: 4, padding: "12px 16px 0", overflowX: "auto" }}>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = tab === n.id;
          return (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              display: "flex", alignItems: "center", gap: 7, padding: "10px 14px", borderRadius: "12px 12px 0 0",
              background: active ? C.panel : "transparent", border: "none", cursor: "pointer",
              color: active ? C.goldDark : C.inkDim, fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 14.5,
              borderBottom: active ? `3px solid ${C.gold}` : "3px solid transparent", whiteSpace: "nowrap",
            }}>
              <Icon size={16} /> {n.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
        {tab === "panel" && <Panel data={data} setTab={setTab} />}
        {tab === "ventas" && <Ventas data={data} setData={setData} setModal={setModal} />}
        {tab === "clientes" && <Clientes data={data} setData={setData} setModal={setModal} />}
        {tab === "inventario" && <Inventario data={data} setData={setData} setModal={setModal} />}
        {tab === "facturas" && <Facturas data={data} setData={setData} setModal={setModal} />}
        {tab === "rutas" && <Rutas data={data} />}
        {tab === "pedidos" && <Pedidos data={data} setData={setData} />}
      </div>

      {modal?.type === "cliente" && <ClienteModal cliente={modal.payload} onClose={() => setModal(null)} data={data} setData={setData} />}
      {modal?.type === "producto" && <ProductoModal producto={modal.payload} onClose={() => setModal(null)} data={data} setData={setData} />}
      {modal?.type === "factura" && <FacturaModal factura={modal.payload} onClose={() => setModal(null)} data={data} setData={setData} />}
      {modal?.type === "abono" && <AbonoModal cliente={modal.payload} onClose={() => setModal(null)} data={data} setData={setData} />}
      {modal?.type === "verFactura" && <VerFacturaModal venta={modal.payload} data={data} onClose={() => setModal(null)} />}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <Card style={{ flex: "1 1 180px", minWidth: 180 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Icon size={17} color={accent || C.goldDark} />
        <span style={{ fontSize: 13, color: C.inkDim, fontWeight: 700 }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: C.ink }}>{value}</div>
      {sub && <div style={{ fontSize: 12.5, color: C.inkDim, marginTop: 3, fontWeight: 600 }}>{sub}</div>}
    </Card>
  );
}

function Panel({ data, setTab }) {
  const hoy = todayStr();
  const ventasHoy = data.ventas.filter((v) => v.fecha === hoy);
  const totalHoy = ventasHoy.reduce((s, v) => s + v.total, 0);
  const totalPorCobrar = data.clientes.reduce((s, c) => s + c.saldo, 0);
  const facturasPendientes = data.facturasPorPagar.filter((f) => !f.pagada);
  const totalPorPagar = facturasPendientes.reduce((s, f) => s + f.monto, 0);
  const bajoStock = [];
  data.productos.forEach((p) => p.marcas.forEach((m) => {
    if (m.stock <= (p.ventaPorPeso ? 5 : 8)) bajoStock.push({ producto: p.nombre, marca: m.nombre, stock: m.stock, unidad: p.ventaPorPeso ? "kg" : "u" });
  }));
  const pedidosPendientes = data.pedidos.filter((p) => p.estado === "pendiente");

  return (
    <div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
        <KpiCard icon={ShoppingCart} label="Ventas de hoy" value={fmtMoney(totalHoy)} sub={`${ventasHoy.length} ventas registradas`} accent={C.green} />
        <KpiCard icon={Wallet} label="Por cobrar a clientes" value={fmtMoney(totalPorCobrar)} sub={`${data.clientes.filter(c=>c.saldo>0).length} clientes con saldo`} accent={C.red} />
        <KpiCard icon={FileText} label="Por pagar a proveedores" value={fmtMoney(totalPorPagar)} sub={`${facturasPendientes.length} facturas pendientes`} />
        <KpiCard icon={ClipboardList} label="Pedidos nuevos" value={pedidosPendientes.length} sub="esperando revisión" />
      </div>

      {bajoStock.length > 0 && (
        <Card style={{ marginBottom: 16, borderColor: C.red }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <AlertTriangle size={18} color={C.red} />
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Inventario bajo</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {bajoStock.map((b, i) => (
              <div key={i} style={{ fontSize: 14.5, color: C.inkDim, fontWeight: 600 }}>
                {b.producto} {b.marca !== "Único" && `(${b.marca})`} — quedan <b style={{ color: C.red }}>{b.stock} {b.unidad}</b>
              </div>
            ))}
          </div>
          <Btn variant="ghost" style={{ marginTop: 12 }} onClick={() => setTab("inventario")}>Ir a inventario</Btn>
        </Card>
      )}

      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Clientes con saldo pendiente</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.clientes.filter((c) => c.saldo > 0).map((c) => (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: C.panelAlt, borderRadius: 10 }}>
              <span style={{ fontWeight: 700 }}>{c.nombre}</span>
              <Pill color={C.red} bg={C.redBg}>{fmtMoney(c.saldo)}</Pill>
            </div>
          ))}
          {data.clientes.filter((c) => c.saldo > 0).length === 0 && <div style={{ color: C.inkDim }}>Ningún cliente tiene saldo pendiente. ¡Muy bien!</div>}
        </div>
      </Card>
    </div>
  );
}

function Ventas({ data, setData, setModal }) {
  const [clienteId, setClienteId] = useState(data.clientes[0]?.id || "");
  const [items, setItems] = useState([]);
  const [prodSel, setProdSel] = useState(data.productos[0]?.id || "");
  const [marcaSel, setMarcaSel] = useState(data.productos[0]?.marcas[0]?.nombre || "");
  const [cantidad, setCantidad] = useState("");
  const [montoPagado, setMontoPagado] = useState("");

  const producto = data.productos.find((p) => p.id === prodSel);
  const marcas = producto?.marcas || [];

  function agregarItem() {
    if (!producto || !cantidad || Number(cantidad) <= 0) return;
    const cant = Number(cantidad);
    const subtotal = cant * producto.precio;
    setItems([...items, { productoId: producto.id, nombre: producto.nombre, marca: marcaSel, cantidad: cant, unidad: producto.ventaPorPeso ? "kg" : "u", precioUnit: producto.precio, subtotal }]);
    setCantidad("");
  }

  function quitarItem(idx) {
    setItems(items.filter((_, i) => i !== idx));
  }

  const total = items.reduce((s, it) => s + it.subtotal, 0);

  function registrarVenta() {
    if (items.length === 0 || !clienteId) return;
    const pagado = Number(montoPagado) || 0;
    const saldoNuevo = Math.max(total - pagado, 0);
    const venta = { id: uid("v"), clienteId, fecha: todayStr(), items, total, montoPagado: pagado, saldo: saldoNuevo };

    setData((d) => {
      const productos = d.productos.map((p) => {
        const itemsDelProducto = items.filter((it) => it.productoId === p.id);
        if (itemsDelProducto.length === 0) return p;
        return {
          ...p,
          marcas: p.marcas.map((m) => {
            const it = itemsDelProducto.find((x) => x.marca === m.nombre);
            return it ? { ...m, stock: Math.max(0, m.stock - it.cantidad) } : m;
          }),
        };
      });
      const clientes = d.clientes.map((c) => {
        if (c.id !== clienteId) return c;
        const historial = [...c.historial, { id: uid("h"), fecha: venta.fecha, tipo: "venta", monto: total, detalle: `Venta · ${items.length} producto(s)` }];
        return { ...c, saldo: c.saldo + saldoNuevo, historial };
      });
      return { ...d, productos, clientes, ventas: [venta, ...d.ventas] };
    });

    setItems([]);
    setMontoPagado("");
  }

  return (
    <div>
      <Card style={{ marginBottom: 18 }}>
        <h3 style={{ fontSize: 17, fontWeight: 800, margin: "0 0 14px" }}>Nueva venta</h3>
        <Field label="Cliente">
          <select style={inputStyle} value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
            {data.clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Field>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 180px" }}>
            <Field label="Producto">
              <select style={inputStyle} value={prodSel} onChange={(e) => { setProdSel(e.target.value); const p = data.productos.find(x=>x.id===e.target.value); setMarcaSel(p?.marcas[0]?.nombre||""); }}>
                {data.productos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </Field>
          </div>
          {marcas.length > 1 && (
            <div style={{ flex: "1 1 140px" }}>
              <Field label="Marca">
                <select style={inputStyle} value={marcaSel} onChange={(e) => setMarcaSel(e.target.value)}>
                  {marcas.map((m) => <option key={m.nombre} value={m.nombre}>{m.nombre}</option>)}
                </select>
              </Field>
            </div>
          )}
          <div style={{ flex: "1 1 140px" }}>
            <Field label={producto?.ventaPorPeso ? "Peso (kg)" : "Cantidad (unidades)"}>
              <input type="number" style={inputStyle} value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder={producto?.ventaPorPeso ? "ej. 2.5" : "ej. 4"} />
            </Field>
          </div>
          <Btn onClick={agregarItem} style={{ marginBottom: 14 }}><Plus size={16} /> Agregar</Btn>
        </div>

        {items.length > 0 && (
          <div style={{ marginTop: 6, marginBottom: 14 }}>
            {items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: C.panelAlt, borderRadius: 10, marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14.5 }}>{it.nombre} {it.marca !== "Único" && `(${it.marca})`} — {it.cantidad} {it.unidad}</span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontWeight: 800 }}>{fmtMoney(it.subtotal)}</span>
                  <Trash2 size={16} color={C.red} style={{ cursor: "pointer" }} onClick={() => quitarItem(i)} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderTop: `2px solid ${C.border}`, marginBottom: 14 }}>
          <span style={{ fontSize: 17, fontWeight: 800 }}>Total</span>
          <span style={{ fontSize: 22, fontWeight: 900, color: C.goldDark }}>{fmtMoney(total)}</span>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Monto pagado ahora (deja vacío si es fiado)">
              <input type="number" style={inputStyle} value={montoPagado} onChange={(e) => setMontoPagado(e.target.value)} placeholder="0" />
            </Field>
          </div>
          <Btn variant="green" onClick={registrarVenta} style={{ marginBottom: 14 }}><CheckCircle2 size={16} /> Registrar venta</Btn>
        </div>
      </Card>

      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Ventas recientes</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.ventas.slice(0, 15).map((v) => {
            const cliente = data.clientes.find((c) => c.id === v.clienteId);
            return (
              <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: C.panelAlt, borderRadius: 10, flexWrap: "wrap", gap: 6 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{cliente?.nombre || "Cliente eliminado"}</div>
                  <div style={{ fontSize: 12.5, color: C.inkDim, fontWeight: 600 }}>{fmtDate(v.fecha)} · {v.items.length} producto(s)</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {v.saldo > 0 ? <Pill color={C.red} bg={C.redBg}>Fiado {fmtMoney(v.saldo)}</Pill> : <Pill color={C.green} bg={C.greenBg}>Pagada</Pill>}
                  <span style={{ fontWeight: 800 }}>{fmtMoney(v.total)}</span>
                  <Btn variant="ghost" style={{ padding: "7px 10px" }} onClick={() => setModal({ type: "verFactura", payload: v })}><FileText size={14} /></Btn>
                </div>
              </div>
            );
          })}
          {data.ventas.length === 0 && <div style={{ color: C.inkDim }}>Aún no hay ventas registradas.</div>}
        </div>
      </Card>
    </div>
  );
}

function Clientes({ data, setData, setModal }) {
  function eliminar(id) {
    setData((d) => ({ ...d, clientes: d.clientes.filter((c) => c.id !== id) }));
  }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <Btn onClick={() => setModal({ type: "cliente", payload: null })}><Plus size={16} /> Nuevo cliente</Btn>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {data.clientes.map((c) => (
          <Card key={c.id}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 17 }}>{c.nombre}</div>
                <div style={{ fontSize: 13.5, color: C.inkDim, fontWeight: 600, display: "flex", gap: 14, flexWrap: "wrap", marginTop: 4 }}>
                  <span><MapPin size={12} style={{ verticalAlign: -1 }} /> {c.direccion}</span>
                  {c.telefono && <span><Phone size={12} style={{ verticalAlign: -1 }} /> {c.telefono}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {c.saldo > 0 ? <Pill color={C.red} bg={C.redBg}>Debe {fmtMoney(c.saldo)}</Pill> : <Pill color={C.green} bg={C.greenBg}>Al día</Pill>}
                <Btn variant="ghost" style={{ padding: "8px 10px" }} onClick={() => setModal({ type: "cliente", payload: c })}><Pencil size={14} /></Btn>
                <Btn variant="danger" style={{ padding: "8px 10px" }} onClick={() => eliminar(c.id)}><Trash2 size={14} /></Btn>
              </div>
            </div>
            {c.saldo > 0 && (
              <Btn variant="green" style={{ marginTop: 12 }} onClick={() => setModal({ type: "abono", payload: c })}>
                <ArrowDownCircle size={16} /> Registrar abono
              </Btn>
            )}
            {c.historial.length > 0 && (
              <div style={{ marginTop: 12, borderTop: `2px solid ${C.border}`, paddingTop: 10 }}>
                {c.historial.slice(-4).reverse().map((h) => (
                  <div key={h.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, padding: "4px 0", color: C.inkDim, fontWeight: 600 }}>
                    <span>{fmtDate(h.fecha)} · {h.detalle}</span>
                    <span style={{ color: h.tipo === "abono" ? C.green : C.ink, fontWeight: 800 }}>
                      {h.tipo === "abono" ? "-" : ""}{fmtMoney(h.monto)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function Inventario({ data, setData, setModal }) {
  function ajustar(prodId, marcaNombre, delta) {
    setData((d) => ({
      ...d,
      productos: d.productos.map((p) => p.id !== prodId ? p : {
        ...p, marcas: p.marcas.map((m) => m.nombre !== marcaNombre ? m : { ...m, stock: Math.max(0, m.stock + delta) }),
      }),
    }));
  }
  function eliminarProducto(id) {
    setData((d) => ({ ...d, productos: d.productos.filter((p) => p.id !== id) }));
  }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <Btn onClick={() => setModal({ type: "producto", payload: null })}><Plus size={16} /> Nuevo producto</Btn>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {data.productos.map((p) => (
          <Card key={p.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {p.ventaPorPeso ? <Scale size={17} color={C.goldDark} /> : <Boxes size={17} color={C.goldDark} />}
                <span style={{ fontWeight: 800, fontSize: 16.5 }}>{p.nombre}</span>
                <Pill color={C.goldDark} bg={C.goldBg}>{fmtMoney(p.precio)} / {p.ventaPorPeso ? "kg" : "u"}</Pill>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn variant="ghost" style={{ padding: "7px 10px" }} onClick={() => setModal({ type: "producto", payload: p })}><Pencil size={14} /></Btn>
                <Btn variant="danger" style={{ padding: "7px 10px" }} onClick={() => eliminarProducto(p.id)}><Trash2 size={14} /></Btn>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {p.marcas.map((m) => {
                const bajo = m.stock <= (p.ventaPorPeso ? 5 : 8);
                return (
                  <div key={m.nombre} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.panelAlt, borderRadius: 10, padding: "8px 12px" }}>
                    <span style={{ fontWeight: 700, fontSize: 14.5 }}>{m.nombre}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 800, color: bajo ? C.red : C.ink }}>{m.stock} {p.ventaPorPeso ? "kg" : "u"}</span>
                      <ArrowDownCircle size={20} color={C.inkDim} style={{ cursor: "pointer" }} onClick={() => ajustar(p.id, m.nombre, p.ventaPorPeso ? -1 : -1)} />
                      <ArrowUpCircle size={20} color={C.inkDim} style={{ cursor: "pointer" }} onClick={() => ajustar(p.id, m.nombre, p.ventaPorPeso ? 1 : 1)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Facturas({ data, setData, setModal }) {
  function marcarPagada(id) {
    setData((d) => ({ ...d, facturasPorPagar: d.facturasPorPagar.map((f) => f.id === id ? { ...f, pagada: true } : f) }));
  }
  function eliminar(id) {
    setData((d) => ({ ...d, facturasPorPagar: d.facturasPorPagar.filter((f) => f.id !== id) }));
  }
  return (
    <div>
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Facturas por pagar (proveedores)</h3>
          <Btn onClick={() => setModal({ type: "factura", payload: null })}><Plus size={16} /> Nueva</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.facturasPorPagar.map((f) => (
            <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.panelAlt, borderRadius: 10, padding: "10px 12px", flexWrap: "wrap", gap: 6 }}>
              <div>
                <div style={{ fontWeight: 700 }}>{f.proveedor}</div>
                <div style={{ fontSize: 12.5, color: C.inkDim, fontWeight: 600 }}>{f.concepto} · vence {fmtDate(f.fechaVencimiento)}</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {f.pagada ? <Pill color={C.green} bg={C.greenBg}>Pagada</Pill> : <Pill color={C.red} bg={C.redBg}>Pendiente</Pill>}
                <span style={{ fontWeight: 800 }}>{fmtMoney(f.monto)}</span>
                {!f.pagada && <Btn variant="green" style={{ padding: "7px 10px" }} onClick={() => marcarPagada(f.id)}><CheckCircle2 size={14} /></Btn>}
                <Btn variant="danger" style={{ padding: "7px 10px" }} onClick={() => eliminar(f.id)}><Trash2 size={14} /></Btn>
              </div>
            </div>
          ))}
          {data.facturasPorPagar.length === 0 && <div style={{ color: C.inkDim }}>No hay facturas registradas.</div>}
        </div>
      </Card>

      <Card>
        <h3 style={{ fontSize: 17, fontWeight: 800, margin: "0 0 12px" }}>Facturas emitidas a clientes</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.ventas.map((v) => {
            const cliente = data.clientes.find((c) => c.id === v.clienteId);
            return (
              <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.panelAlt, borderRadius: 10, padding: "10px 12px" }}>
                <span style={{ fontWeight: 700 }}>{cliente?.nombre} — {fmtDate(v.fecha)}</span>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontWeight: 800 }}>{fmtMoney(v.total)}</span>
                  <Btn variant="ghost" style={{ padding: "7px 10px" }} onClick={() => setModal({ type: "verFactura", payload: v })}>Ver</Btn>
                </div>
              </div>
            );
          })}
          {data.ventas.length === 0 && <div style={{ color: C.inkDim }}>Aún no se han generado facturas.</div>}
        </div>
      </Card>
    </div>
  );
}

function Rutas({ data }) {
  const barrios = [...new Set(data.clientes.map((c) => c.barrio))];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {barrios.map((barrio) => {
        const clientesRuta = data.clientes.filter((c) => c.barrio === barrio);
        const url = buildMapsUrl(clientesRuta.map((c) => c.direccion));
        return (
          <Card key={barrio}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Truck size={17} color={C.goldDark} />
                <span style={{ fontWeight: 800, fontSize: 16.5 }}>{barrio}</span>
                <Pill color={C.goldDark} bg={C.goldBg}>{clientesRuta.length} paradas</Pill>
              </div>
              {url && (
                <a href={url} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                  <Btn variant="green"><ExternalLink size={15} /> Abrir ruta en Google Maps</Btn>
                </a>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {clientesRuta.map((c, i) => (
                <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14.5, color: C.inkDim, fontWeight: 600 }}>
                  <span style={{ width: 20, fontWeight: 800, color: C.goldDark }}>{i + 1}.</span>
                  <span style={{ color: C.ink, fontWeight: 700 }}>{c.nombre}</span>
                  <span>— {c.direccion}</span>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
      {barrios.length === 0 && <div style={{ color: C.inkDim }}>Registra clientes con dirección y barrio para armar las rutas.</div>}
    </div>
  );
}

function Pedidos({ data, setData }) {
  const [form, setForm] = useState({ nombreCliente: "", telefono: "", direccion: "", nota: "" });

  function crearPedido() {
    if (!form.nombreCliente.trim()) return;
    const pedido = { id: uid("o"), ...form, fecha: todayStr(), estado: "pendiente" };
    setData((d) => ({ ...d, pedidos: [pedido, ...d.pedidos] }));
    setForm({ nombreCliente: "", telefono: "", direccion: "", nota: "" });
  }

  function procesar(id) {
    setData((d) => ({ ...d, pedidos: d.pedidos.map((p) => p.id === id ? { ...p, estado: "procesado" } : p) }));
  }

  return (
    <div>
      <Card style={{ marginBottom: 18, background: C.goldBg, borderColor: C.goldDark }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Copy size={16} color={C.goldDark} />
          <span style={{ fontWeight: 800, fontSize: 14.5 }}>Sobre el link de pedidos</span>
        </div>
        <div style={{ fontSize: 13.5, color: C.inkDim, fontWeight: 600, lineHeight: 1.5 }}>
          Este formulario simula el pedido que llenaría un cliente desde un link público. Para tener un link real que
          funcione desde el celular de cualquier cliente (fuera de esta conversación con Claude), la app necesita
          publicarse como sitio web — con gusto te ayudo a dar ese paso cuando quieras.
        </div>
      </Card>

      <Card style={{ marginBottom: 18 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Formulario de pedido (vista cliente)</h3>
        <Field label="Nombre"><input style={inputStyle} value={form.nombreCliente} onChange={(e) => setForm({ ...form, nombreCliente: e.target.value })} /></Field>
        <Field label="Teléfono"><input style={inputStyle} value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></Field>
        <Field label="Dirección de entrega"><input style={inputStyle} value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></Field>
        <Field label="¿Qué necesita?"><textarea style={{ ...inputStyle, minHeight: 80 }} value={form.nota} onChange={(e) => setForm({ ...form, nota: e.target.value })} placeholder="Ej: 2 kg de queso costeño, 1 cuajada" /></Field>
        <Btn onClick={crearPedido}><Plus size={16} /> Enviar pedido</Btn>
      </Card>

      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Pedidos recibidos</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.pedidos.map((p) => (
            <div key={p.id} style={{ background: C.panelAlt, borderRadius: 10, padding: "10px 12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.nombreCliente} · {p.telefono}</div>
                  <div style={{ fontSize: 13, color: C.inkDim, fontWeight: 600 }}>{p.direccion}</div>
                  <div style={{ fontSize: 13.5, marginTop: 4 }}>{p.nota}</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {p.estado === "pendiente" ? <Pill color={C.red} bg={C.redBg}>Pendiente</Pill> : <Pill color={C.green} bg={C.greenBg}>Procesado</Pill>}
                  {p.estado === "pendiente" && <Btn variant="green" style={{ padding: "7px 10px" }} onClick={() => procesar(p.id)}><CheckCircle2 size={14} /></Btn>}
                </div>
              </div>
            </div>
          ))}
          {data.pedidos.length === 0 && <div style={{ color: C.inkDim }}>No hay pedidos todavía.</div>}
        </div>
      </Card>
    </div>
  );
}

function ClienteModal({ cliente, onClose, data, setData }) {
  const [form, setForm] = useState(cliente || { nombre: "", telefono: "", direccion: "", barrio: "" });
  function guardar() {
    if (!form.nombre.trim()) return;
    if (cliente) {
      setData((d) => ({ ...d, clientes: d.clientes.map((c) => c.id === cliente.id ? { ...c, ...form } : c) }));
    } else {
      setData((d) => ({ ...d, clientes: [...d.clientes, { ...form, id: uid("c"), saldo: 0, historial: [] }] }));
    }
    onClose();
  }
  return (
    <Modal title={cliente ? "Editar cliente" : "Nuevo cliente"} onClose={onClose}>
      <Field label="Nombre"><input style={inputStyle} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></Field>
      <Field label="Teléfono"><input style={inputStyle} value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></Field>
      <Field label="Dirección"><input style={inputStyle} value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></Field>
      <Field label="Barrio / zona de ruta"><input style={inputStyle} value={form.barrio} onChange={(e) => setForm({ ...form, barrio: e.target.value })} placeholder="Ej: Centro, Malpaso, San Carlos" /></Field>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Btn onClick={guardar} style={{ flex: 1, justifyContent: "center" }}><CheckCircle2 size={16} /> Guardar</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
      </div>
    </Modal>
  );
}

function ProductoModal({ producto, onClose, data, setData }) {
  const [nombre, setNombre] = useState(producto?.nombre || "");
  const [ventaPorPeso, setVentaPorPeso] = useState(producto?.ventaPorPeso || false);
  const [precio, setPrecio] = useState(producto?.precio || "");
  const [marcas, setMarcas] = useState(producto?.marcas.map((m) => m.nombre).join(", ") || "Único");

  function guardar() {
    if (!nombre.trim() || !precio) return;
    const listaMarcas = marcas.split(",").map((m) => m.trim()).filter(Boolean).slice(0, 5);
    const nuevasMarcas = listaMarcas.map((nm) => {
      const existente = producto?.marcas.find((m) => m.nombre === nm);
      return existente || { nombre: nm, stock: 0 };
    });
    if (producto) {
      setData((d) => ({ ...d, productos: d.productos.map((p) => p.id === producto.id ? { ...p, nombre, ventaPorPeso, precio: Number(precio), marcas: nuevasMarcas } : p) }));
    } else {
      setData((d) => ({ ...d, productos: [...d.productos, { id: uid("p"), nombre, ventaPorPeso, precio: Number(precio), marcas: nuevasMarcas }] }));
    }
    onClose();
  }

  return (
    <Modal title={producto ? "Editar producto" : "Nuevo producto"} onClose={onClose}>
      <Field label="Nombre del producto"><input style={inputStyle} value={nombre} onChange={(e) => setNombre(e.target.value)} /></Field>
      <Field label="¿Cómo se vende?">
        <select style={inputStyle} value={ventaPorPeso ? "peso" : "unidad"} onChange={(e) => setVentaPorPeso(e.target.value === "peso")}>
          <option value="unidad">Por unidad</option>
          <option value="peso">Por peso (kg)</option>
        </select>
      </Field>
      <Field label={ventaPorPeso ? "Precio por kilo" : "Precio por unidad"}>
        <input type="number" style={inputStyle} value={precio} onChange={(e) => setPrecio(e.target.value)} />
      </Field>
      <Field label="Marcas o variantes (separadas por coma, máx. 5)">
        <input style={inputStyle} value={marcas} onChange={(e) => setMarcas(e.target.value)} placeholder="Ej: Colanta, Alquería, Propia" />
      </Field>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Btn onClick={guardar} style={{ flex: 1, justifyContent: "center" }}><CheckCircle2 size={16} /> Guardar</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
      </div>
    </Modal>
  );
}

function FacturaModal({ factura, onClose, data, setData }) {
  const [form, setForm] = useState(factura || { proveedor: "", concepto: "", monto: "", fechaEmision: todayStr(), fechaVencimiento: todayStr(), pagada: false });
  function guardar() {
    if (!form.proveedor.trim() || !form.monto) return;
    const registro = { ...form, monto: Number(form.monto) };
    if (factura) {
      setData((d) => ({ ...d, facturasPorPagar: d.facturasPorPagar.map((f) => f.id === factura.id ? { ...registro, id: factura.id } : f) }));
    } else {
      setData((d) => ({ ...d, facturasPorPagar: [...d.facturasPorPagar, { ...registro, id: uid("f") }] }));
    }
    onClose();
  }
  return (
    <Modal title={factura ? "Editar factura" : "Nueva factura por pagar"} onClose={onClose}>
      <Field label="Proveedor"><input style={inputStyle} value={form.proveedor} onChange={(e) => setForm({ ...form, proveedor: e.target.value })} /></Field>
      <Field label="Concepto"><input style={inputStyle} value={form.concepto} onChange={(e) => setForm({ ...form, concepto: e.target.value })} /></Field>
      <Field label="Monto"><input type="number" style={inputStyle} value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })} /></Field>
      <Field label="Fecha de vencimiento"><input type="date" style={inputStyle} value={form.fechaVencimiento} onChange={(e) => setForm({ ...form, fechaVencimiento: e.target.value })} /></Field>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Btn onClick={guardar} style={{ flex: 1, justifyContent: "center" }}><CheckCircle2 size={16} /> Guardar</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
      </div>
    </Modal>
  );
}

function AbonoModal({ cliente, onClose, data, setData }) {
  const [monto, setMonto] = useState("");
  function guardar() {
    const val = Number(monto);
    if (!val || val <= 0) return;
    setData((d) => ({
      ...d,
      clientes: d.clientes.map((c) => c.id !== cliente.id ? c : {
        ...c, saldo: Math.max(0, c.saldo - val),
        historial: [...c.historial, { id: uid("h"), fecha: todayStr(), tipo: "abono", monto: val, detalle: "Abono a cuenta" }],
      }),
    }));
    onClose();
  }
  return (
    <Modal title={`Abono de ${cliente.nombre}`} onClose={onClose}>
      <div style={{ marginBottom: 12, fontWeight: 700 }}>Saldo actual: <span style={{ color: C.red }}>{fmtMoney(cliente.saldo)}</span></div>
      <Field label="Monto del abono"><input type="number" style={inputStyle} value={monto} onChange={(e) => setMonto(e.target.value)} /></Field>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Btn variant="green" onClick={guardar} style={{ flex: 1, justifyContent: "center" }}><CheckCircle2 size={16} /> Registrar abono</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
      </div>
    </Modal>
  );
}

function VerFacturaModal({ venta, data, onClose }) {
  const cliente = data.clientes.find((c) => c.id === venta.clienteId);
  return (
    <Modal title="Factura de venta" onClose={onClose} wide>
      <div style={{ borderBottom: `2px solid ${C.border}`, paddingBottom: 12, marginBottom: 12 }}>
        <div style={{ fontWeight: 900, fontSize: 18 }}>Darwin Parra Distribuciones</div>
        <div style={{ color: C.inkDim, fontWeight: 600, fontSize: 13.5 }}>Quesos y derivados lácteos · San Gil, Santander</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700 }}>Cliente: {cliente?.nombre}</div>
          <div style={{ fontSize: 13, color: C.inkDim }}>{cliente?.direccion}</div>
        </div>
        <div style={{ fontWeight: 700 }}>Fecha: {fmtDate(venta.fecha)}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
        {venta.items.map((it, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 14.5, padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
            <span>{it.nombre} {it.marca !== "Único" && `(${it.marca})`} — {it.cantidad} {it.unidad} × {fmtMoney(it.precioUnit)}</span>
            <span style={{ fontWeight: 800 }}>{fmtMoney(it.subtotal)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 900, marginBottom: 6 }}>
        <span>Total</span><span style={{ color: C.goldDark }}>{fmtMoney(venta.total)}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.inkDim, fontWeight: 700 }}>
        <span>Pagado</span><span>{fmtMoney(venta.montoPagado)}</span>
      </div>
      {venta.saldo > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.red, fontWeight: 800 }}>
          <span>Saldo pendiente</span><span>{fmtMoney(venta.saldo)}</span>
        </div>
      )}
    </Modal>
  );
}
