import type {
  Customer,
  DemoState,
  GRN,
  GRNItem,
  Invoice,
  InvoiceStatus,
  OrderItem,
  POStatus,
  Product,
  ProductCategory,
  PurchaseOrder,
  SalesOrder,
  Settings,
  Shipment,
  ShipmentStatus,
  SOStatus,
  Supplier,
  SupplierPayment,
  PaymentMethod,
  PaymentStatus,
  Task,
} from '../types'
import { DEMO_TODAY } from '../utils/format'
import { orderTotals, round2 } from '../utils/calc'

/* ------------------------------------------------------------------ */
/* Products — electrical catalogue, illustrative indicative pricing    */
/* ------------------------------------------------------------------ */

type P = [code: string, name: string, category: ProductCategory, brand: string, unit: string, price: number, stock: number]

const productRows: P[] = [
  // Lighting Solutions
  ['LGT-1001', 'LED Panel Light 18W Round', 'Lighting Solutions', 'Philips', 'Nos', 640, 86],
  ['LGT-1002', 'LED Bulb 9W B22 Cool Daylight', 'Lighting Solutions', 'Crompton', 'Nos', 92, 540],
  ['LGT-1003', 'LED Flood Light 100W', 'Lighting Solutions', 'Havells', 'Nos', 2450, 64],
  ['LGT-1004', 'LED Street Light 60W', 'Lighting Solutions', 'Philips', 'Nos', 4180, 38],
  ['LGT-1005', 'LED Tube Light 20W 4ft', 'Lighting Solutions', 'Panasonic', 'Nos', 310, 210],
  ['LGT-1006', 'LED High Bay Light 150W', 'Lighting Solutions', 'Crompton', 'Nos', 4890, 14],
  ['LGT-1007', 'LED Garden Bollard 12W', 'Lighting Solutions', 'Legrand', 'Nos', 3350, 26],
  ['LGT-1008', 'LED Downlight 12W Square', 'Lighting Solutions', 'Schneider Electric', 'Nos', 545, 96],
  // Poles and Pole Accessories
  ['POL-2001', 'GI Octagonal Pole 9m (120 kg)', 'Poles and Pole Accessories', 'Unbranded', 'Nos', 18500, 18],
  ['POL-2002', 'GI Tubular Pole 8m', 'Poles and Pole Accessories', 'Unbranded', 'Nos', 12400, 24],
  ['POL-2003', 'Pole Bracket — Single Arm', 'Poles and Pole Accessories', 'Unbranded', 'Nos', 680, 120],
  ['POL-2004', 'Pole Clamp Set (Set of 4)', 'Poles and Pole Accessories', 'Unbranded', 'Set', 240, 210],
  ['POL-2005', 'GI Earthing Strip 25 x 6 mm', 'Poles and Pole Accessories', 'Unbranded', 'Kg', 92, 640],
  ['POL-2006', 'Foundation Bolt Set M20', 'Poles and Pole Accessories', 'Unbranded', 'Set', 420, 150],
  // Electrical Products and Accessories
  ['ELE-3001', 'PVC Insulated Copper Wire 1.5 sqmm (90 m)', 'Electrical Products and Accessories', 'Polycab', 'Roll', 1930, 180],
  ['ELE-3002', 'PVC Insulated Copper Wire 2.5 sqmm (90 m)', 'Electrical Products and Accessories', 'Polycab', 'Roll', 3120, 140],
  ['ELE-3003', 'FR Wire 4.0 sqmm (90 m)', 'Electrical Products and Accessories', 'Havells', 'Roll', 4780, 72],
  ['ELE-3004', 'MCB 16A Single Pole', 'Electrical Products and Accessories', 'Schneider Electric', 'Nos', 315, 420],
  ['ELE-3005', 'MCB 32A Double Pole', 'Electrical Products and Accessories', 'Legrand', 'Nos', 1180, 130],
  ['ELE-3006', 'RCCB 63A 30mA Double Pole', 'Electrical Products and Accessories', 'Havells', 'Nos', 3720, 58],
  ['ELE-3007', 'Modular Switch 6A One Way', 'Electrical Products and Accessories', 'Legrand', 'Nos', 96, 760],
  ['ELE-3008', '6A Socket with Shutter', 'Electrical Products and Accessories', 'Panasonic', 'Nos', 138, 430],
  ['ELE-3009', 'Industrial Plug & Socket 32A', 'Electrical Products and Accessories', 'Siemens', 'Nos', 980, 96],
  ['ELE-3010', 'PVC Conduit Pipe 25 mm (3 m)', 'Electrical Products and Accessories', 'Polycab', 'Length', 148, 610],
  ['ELE-3011', 'Brass Cable Gland 25 mm', 'Electrical Products and Accessories', 'ABB', 'Nos', 165, 320],
  ['ELE-3012', 'LT PVC Cable 4C x 6 sqmm', 'Electrical Products and Accessories', 'Polycab', 'Metre', 268, 980],
  // Distribution Boxes
  ['DBX-4001', 'SPN Distribution Board 8 Way', 'Electrical Distribution Boxes', 'Schneider Electric', 'Nos', 2480, 38],
  ['DBX-4002', 'TPN Distribution Board 12 Way', 'Electrical Distribution Boxes', 'Legrand', 'Nos', 5640, 22],
  ['DBX-4003', 'Metal Clad DB 4 Way', 'Electrical Distribution Boxes', 'Havells', 'Nos', 1320, 46],
  ['DBX-4004', 'MCCB Panel Board 4 Way', 'Electrical Distribution Boxes', 'Siemens', 'Nos', 18500, 8],
  ['DBX-4005', 'Busbar Chamber 200A', 'Electrical Distribution Boxes', 'ABB', 'Nos', 9200, 11],
  // Flameproof / weatherproof / waterproof
  ['FLP-5001', 'Flameproof Light Fitting 2 x 36W', 'Flameproof, Weatherproof and Waterproof Products', 'Crompton', 'Nos', 8650, 18],
  ['FLP-5002', 'Flameproof Junction Box 4 Way', 'Flameproof, Weatherproof and Waterproof Products', 'ABB', 'Nos', 3450, 30],
  ['FLP-5003', 'Weatherproof Lighting Fixture IP65 36W', 'Flameproof, Weatherproof and Waterproof Products', 'Philips', 'Nos', 2150, 42],
  ['FLP-5004', 'Waterproof Cable Gland PG-16', 'Flameproof, Weatherproof and Waterproof Products', 'Havells', 'Nos', 210, 360],
  ['FLP-5005', 'IP66 Industrial Socket 63A', 'Flameproof, Weatherproof and Waterproof Products', 'Siemens', 'Nos', 2460, 34],
  ['FLP-5006', 'Flameproof Push Button Station', 'Flameproof, Weatherproof and Waterproof Products', 'Schneider Electric', 'Nos', 4120, 20],
  // Fans and Ventilation
  ['FAN-6001', 'Ceiling Fan 1200 mm 70W', 'Fans and Ventilation', 'Crompton', 'Nos', 1840, 112],
  ['FAN-6002', 'Ceiling Fan BLDC 1200 mm', 'Fans and Ventilation', 'Havells', 'Nos', 3150, 64],
  ['FAN-6003', 'Wall Mounting Fan 400 mm', 'Fans and Ventilation', 'Crompton', 'Nos', 2380, 36],
  ['FAN-6004', 'Exhaust Fan 250 mm', 'Fans and Ventilation', 'Panasonic', 'Nos', 1980, 48],
  ['FAN-6005', 'Industrial Pedestal Fan 24"', 'Fans and Ventilation', 'Crompton', 'Nos', 5650, 18],
  ['FAN-6006', 'Inline Duct Fan 150 mm', 'Fans and Ventilation', 'Panasonic', 'Nos', 4290, 16],
]

export const products: Product[] = productRows.map(([code, name, category, brand, unit, price, stock], i) => ({
  id: `PRD-${String(i + 1).padStart(3, '0')}`,
  code,
  name,
  category,
  brand,
  unit,
  price,
  stock,
}))

const productByCode = new Map(products.map((p) => [p.code, p]))

/* ------------------------------------------------------------------ */
/* Suppliers & customers — entirely fictional entities                 */
/* ------------------------------------------------------------------ */

export const suppliers: Supplier[] = [
  {
    id: 'SUP-001',
    name: 'Sunlight Electricals Distributors',
    contactPerson: 'K. Raghavan',
    phone: '+91 98430 22110',
    email: 'sales@sunlightelec-demo.in',
    location: 'Coimbatore, Tamil Nadu',
    gstin: '33DEMO1001A1Z1',
    transactions: 37,
    status: 'Active',
  },
  {
    id: 'SUP-002',
    name: 'Vaigai Lighting Supplies',
    contactPerson: 'M. Selvaraj',
    phone: '+91 98650 11842',
    email: 'orders@vaigailighting-demo.in',
    location: 'Madurai, Tamil Nadu',
    gstin: '33DEMO1002B1Z2',
    transactions: 21,
    status: 'Active',
  },
  {
    id: 'SUP-003',
    name: 'Kongu Cable & Switchgear',
    contactPerson: 'S. Dhanasekaran',
    phone: '+91 99420 55671',
    email: 'accounts@kongucable-demo.in',
    location: 'Erode, Tamil Nadu',
    gstin: '33DEMO1003C1Z3',
    transactions: 45,
    status: 'Active',
  },
  {
    id: 'SUP-004',
    name: 'Cauvery Power Products',
    contactPerson: 'R. Meenakshi',
    phone: '+91 97865 33420',
    email: 'hello@cauverypower-demo.in',
    location: 'Tiruchirappalli, Tamil Nadu',
    gstin: '33DEMO1004D1Z4',
    transactions: 17,
    status: 'Active',
  },
  {
    id: 'SUP-005',
    name: 'Palar Industrial Traders',
    contactPerson: 'V. Anbarasan',
    phone: '+91 96001 77234',
    email: 'desk@palarindustrial-demo.in',
    location: 'Hosur, Tamil Nadu',
    gstin: '33DEMO1005E1Z5',
    transactions: 9,
    status: 'Inactive',
  },
  {
    id: 'SUP-006',
    name: 'Nilgiri Fan Centre',
    contactPerson: 'P. Kavitha',
    phone: '+91 90032 44876',
    email: 'support@nilgirifan-demo.in',
    location: 'Coimbatore, Tamil Nadu',
    gstin: '33DEMO1006F1Z6',
    transactions: 14,
    status: 'Active',
  },
]

export const customers: Customer[] = [
  {
    id: 'CUS-001',
    name: 'Anandha Electricals',
    contactPerson: 'R. Sivakumar',
    phone: '+91 98422 51001',
    email: 'anandha.elec@demo-mail.in',
    location: 'Erode, Tamil Nadu',
    gstin: '33DEMO2001A1Z1',
    type: 'Retailer',
    transactions: 28,
    status: 'Active',
  },
  {
    id: 'CUS-002',
    name: 'Kongu Builders & Contractors',
    contactPerson: 'M. Arunprasad',
    phone: '+91 99655 20345',
    email: 'projects@kongubuilders-demo.in',
    location: 'Perundurai, Tamil Nadu',
    gstin: '33DEMO2002B1Z2',
    type: 'Contractor',
    transactions: 12,
    status: 'Active',
  },
  {
    id: 'CUS-003',
    name: 'Sri Balaji Hardware',
    contactPerson: 'K. Vijayalakshmi',
    phone: '+91 94433 88120',
    email: 'balajihardware@demo-mail.in',
    location: 'Gobichettipalayam, Tamil Nadu',
    gstin: '33DEMO2003C1Z3',
    type: 'Retailer',
    transactions: 19,
    status: 'Active',
  },
  {
    id: 'CUS-004',
    name: 'Texcity Spinning Mills',
    contactPerson: 'N. Ramesh',
    phone: '+91 98940 67210',
    email: 'stores@texcitymills-demo.in',
    location: 'Coimbatore, Tamil Nadu',
    gstin: '33DEMO2004D1Z4',
    type: 'Industrial',
    transactions: 8,
    status: 'Active',
  },
  {
    id: 'CUS-005',
    name: 'Bhavani Agro Traders',
    contactPerson: 'S. Murugesan',
    phone: '+91 97870 11295',
    email: 'bhavaniagro@demo-mail.in',
    location: 'Bhavani, Tamil Nadu',
    gstin: '33DEMO2005E1Z5',
    type: 'Retailer',
    transactions: 6,
    status: 'Inactive',
  },
  {
    id: 'CUS-006',
    name: 'Velan Engineering Works',
    contactPerson: 'T. Prabakaran',
    phone: '+91 90956 44780',
    email: 'purchase@velanengg-demo.in',
    location: 'Salem, Tamil Nadu',
    gstin: '33DEMO2006F1Z6',
    type: 'Industrial',
    transactions: 11,
    status: 'Active',
  },
  {
    id: 'CUS-007',
    name: 'Ayyappan Electromech',
    contactPerson: 'G. Sathish',
    phone: '+91 98431 90652',
    email: 'ayyappan.em@demo-mail.in',
    location: 'Tiruppur, Tamil Nadu',
    gstin: '33DEMO2007G1Z7',
    type: 'Contractor',
    transactions: 5,
    status: 'Active',
  },
]

const supplierById = new Map(suppliers.map((s) => [s.id, s]))
const customerById = new Map(customers.map((c) => [c.id, c]))

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

type ItemSpec = [code: string, qty: number]

function buildItems(specs: ItemSpec[]): OrderItem[] {
  return specs.map(([code, qty]) => {
    const p = productByCode.get(code)
    if (!p) throw new Error(`Unknown product code in seed: ${code}`)
    return {
      productId: p.id,
      name: p.name,
      code: p.code,
      unit: p.unit,
      qty,
      unitPrice: p.price,
      taxPct: 18,
    }
  })
}

function docId(prefix: string, n: number): string {
  return `${prefix}-2026-${String(n).padStart(4, '0')}`
}

/* ------------------------------------------------------------------ */
/* Purchase orders                                                     */
/* ------------------------------------------------------------------ */

interface POSeed {
  no: number
  date: string
  expected: string
  supplier: string
  items: ItemSpec[]
  status: POStatus
  notes: string
}

const poSeeds: POSeed[] = [
  { no: 21, date: '2026-06-03', expected: '2026-06-08', supplier: 'SUP-003', items: [['ELE-3001', 120], ['ELE-3002', 80], ['ELE-3010', 250]], status: 'Completed', notes: 'Regular wire and conduit replenishment.' },
  { no: 22, date: '2026-06-11', expected: '2026-06-16', supplier: 'SUP-001', items: [['LGT-1001', 90], ['LGT-1002', 600], ['LGT-1005', 120], ['LGT-1003', 60], ['LGT-1004', 40]], status: 'Completed', notes: 'Lighting stock for June retail demand.' },
  { no: 23, date: '2026-06-19', expected: '2026-06-24', supplier: 'SUP-002', items: [['LGT-1003', 80], ['LGT-1008', 200], ['FAN-6001', 100]], status: 'Completed', notes: 'Combined lighting and fan lot.' },
  { no: 24, date: '2026-06-26', expected: '2026-06-30', supplier: 'SUP-003', items: [['ELE-3004', 200], ['ELE-3005', 60], ['DBX-4001', 30], ['ELE-3007', 400], ['POL-2003', 60]], status: 'Completed', notes: 'Switchgear restock for retail counters.' },
  { no: 25, date: '2026-07-02', expected: '2026-07-06', supplier: 'SUP-006', items: [['FAN-6001', 100], ['FAN-6002', 80], ['FAN-6004', 60]], status: 'Completed', notes: 'Fan season procurement.' },
  { no: 26, date: '2026-07-10', expected: '2026-07-15', supplier: 'SUP-004', items: [['DBX-4002', 25], ['DBX-4003', 40], ['FLP-5003', 50], ['FLP-5004', 200]], status: 'Completed', notes: 'Distribution boards and weatherproof range.' },
  { no: 27, date: '2026-07-17', expected: '2026-07-24', supplier: 'SUP-003', items: [['POL-2001', 10], ['POL-2002', 18], ['POL-2003', 80], ['POL-2004', 100]], status: 'Completed', notes: 'Pole lot for panchayat street lighting.' },
  { no: 28, date: '2026-07-24', expected: '2026-07-28', supplier: 'SUP-001', items: [['LGT-1006', 12], ['LGT-1004', 30], ['LGT-1001', 80], ['LGT-1002', 500]], status: 'Completed', notes: 'High bay lights for mill enquiry.' },
  { no: 29, date: '2026-08-05', expected: '2026-08-10', supplier: 'SUP-003', items: [['ELE-3012', 500], ['ELE-3003', 80], ['ELE-3006', 40]], status: 'Completed', notes: 'LT cable and FR wire for industrial clients.' },
  { no: 30, date: '2026-08-12', expected: '2026-08-17', supplier: 'SUP-002', items: [['LGT-1004', 40], ['LGT-1005', 200], ['LGT-1007', 30]], status: 'Completed', notes: 'Street lights and decorative range.' },
  { no: 31, date: '2026-08-20', expected: '2026-08-26', supplier: 'SUP-004', items: [['ELE-3009', 80], ['DBX-4004', 6], ['FLP-5005', 20], ['DBX-4005', 8]], status: 'Completed', notes: 'Industrial plugs and panel boards.' },
  { no: 32, date: '2026-08-27', expected: '2026-09-01', supplier: 'SUP-006', items: [['FAN-6003', 30], ['FAN-6005', 15], ['FAN-6006', 12], ['FAN-6002', 30]], status: 'Completed', notes: 'Ventilation range for workshops.' },
  { no: 33, date: '2026-08-30', expected: '2026-09-03', supplier: 'SUP-001', items: [['LGT-1003', 50], ['LGT-1008', 150]], status: 'Completed', notes: 'Flood light build-up ahead of festival demand.' },
  { no: 34, date: '2026-09-03', expected: '2026-09-08', supplier: 'SUP-003', items: [['ELE-3001', 150], ['ELE-3002', 120], ['ELE-3011', 150]], status: 'Completed', notes: 'Monthly cable and wire replenishment.' },
  { no: 35, date: '2026-09-11', expected: '2026-09-16', supplier: 'SUP-001', items: [['LGT-1001', 120], ['LGT-1004', 50], ['LGT-1006', 10], ['LGT-1003', 60]], status: 'Completed', notes: 'Lighting lot for contractor orders.' },
  { no: 36, date: '2026-09-18', expected: '2026-09-23', supplier: 'SUP-004', items: [['DBX-4002', 12], ['DBX-4001', 10], ['FLP-5002', 12], ['FLP-5001', 4]], status: 'Completed', notes: 'Panel boards for mill electrification.' },
  { no: 37, date: '2026-09-25', expected: '2026-10-01', supplier: 'SUP-003', items: [['POL-2003', 80], ['POL-2005', 200], ['POL-2004', 100]], status: 'Completed', notes: 'Pole accessories for ongoing site supply.' },
  { no: 39, date: '2026-10-06', expected: '2026-10-10', supplier: 'SUP-003', items: [['ELE-3002', 180], ['ELE-3004', 250], ['ELE-3005', 50]], status: 'Completed', notes: 'Festive season switchgear stock.' },
  { no: 40, date: '2026-10-13', expected: '2026-10-18', supplier: 'SUP-002', items: [['LGT-1004', 60], ['LGT-1005', 250], ['LGT-1008', 180]], status: 'Completed', notes: 'Street light replenishment for local body tender.' },
  { no: 41, date: '2026-10-20', expected: '2026-10-26', supplier: 'SUP-004', items: [['FLP-5001', 8], ['FLP-5002', 25], ['FLP-5005', 25], ['FLP-5006', 10]], status: 'Completed', notes: 'Flameproof range for spinning mill.' },
  { no: 42, date: '2026-10-27', expected: '2026-10-31', supplier: 'SUP-006', items: [['FAN-6002', 60], ['FAN-6004', 40]], status: 'Approved', notes: 'Second lot pending goods receipt.' },
  { no: 43, date: '2026-10-28', expected: '2026-11-02', supplier: 'SUP-003', items: [['POL-2002', 6], ['POL-2003', 40]], status: 'Completed', notes: 'Pole supply for Kongu Builders site.' },
  { no: 45, date: '2026-11-04', expected: '2026-11-08', supplier: 'SUP-003', items: [['ELE-3001', 200], ['ELE-3012', 400]], status: 'Completed', notes: 'Cable and wire replenishment.' },
  { no: 46, date: '2026-11-11', expected: '2026-11-15', supplier: 'SUP-001', items: [['LGT-1001', 100], ['LGT-1003', 40], ['LGT-1004', 25], ['LGT-1006', 8]], status: 'Completed', notes: 'Mixed lighting lot.' },
  { no: 47, date: '2026-11-18', expected: '2026-11-24', supplier: 'SUP-004', items: [['DBX-4002', 20], ['DBX-4004', 5]], status: 'Approved', notes: 'Awaiting goods receipt from supplier.' },
  { no: 48, date: '2026-11-24', expected: '2026-11-28', supplier: 'SUP-006', items: [['FAN-6001', 120], ['FAN-6003', 25]], status: 'Approved', notes: 'First lot received on 26 Nov; verification pending.' },
  { no: 49, date: '2026-11-25', expected: '2026-12-01', supplier: 'SUP-002', items: [['LGT-1005', 300], ['LGT-1008', 200], ['LGT-1003', 50]], status: 'Pending Approval', notes: 'December lighting season stock.' },
  { no: 50, date: '2026-11-27', expected: '2026-12-02', supplier: 'SUP-003', items: [['POL-2002', 8], ['POL-2004', 120]], status: 'Pending Approval', notes: 'Pole accessories for ongoing Kongu Builders site.' },
  { no: 51, date: '2026-11-28', expected: '2026-12-05', supplier: 'SUP-004', items: [['FLP-5003', 30]], status: 'Draft', notes: 'Draft — confirm quantities with mill client.' },
  { no: 52, date: '2026-09-08', expected: '2026-09-12', supplier: 'SUP-001', items: [['LGT-1003', 40], ['LGT-1005', 150], ['LGT-1002', 700], ['POL-2004', 150]], status: 'Completed', notes: 'Lighting and accessories ahead of the festival season.' },
  { no: 53, date: '2026-10-16', expected: '2026-10-20', supplier: 'SUP-001', items: [['LGT-1003', 60], ['LGT-1004', 30], ['LGT-1001', 100]], status: 'Completed', notes: 'Deepavali lighting build-up.' },
  { no: 54, date: '2026-10-21', expected: '2026-10-25', supplier: 'SUP-003', items: [['ELE-3001', 100], ['ELE-3005', 40]], status: 'Completed', notes: 'Wire and MCB stock for contractor demand.' },
]

export const purchaseOrders: PurchaseOrder[] = poSeeds.map((s) => ({
  id: docId('PO', s.no),
  date: s.date,
  expectedDate: s.expected,
  supplierId: s.supplier,
  supplierName: supplierById.get(s.supplier)!.name,
  items: buildItems(s.items),
  status: s.status,
  notes: s.notes,
  createdBy: 'Demo — Purchase Desk',
}))

const poByNo = new Map(poSeeds.map((s) => [s.no, purchaseOrders.find((p) => p.id === docId('PO', s.no))!]))

/* ------------------------------------------------------------------ */
/* Goods receipt notes                                                 */
/* ------------------------------------------------------------------ */

interface GRNSeed {
  no: number
  date: string
  poNo: number
  status: GRN['status']
  rows: [code: string, received: number, accepted: number, damaged: number][]
  remarks: string
}

const grnSeeds: GRNSeed[] = [
  { no: 88, date: '2026-11-26', poNo: 48, status: 'Recorded', rows: [['FAN-6001', 120, 118, 2], ['FAN-6003', 25, 25, 0]], remarks: 'Two fans dented in transit; replacement requested.' },
  { no: 89, date: '2026-11-24', poNo: 46, status: 'Recorded', rows: [['LGT-1001', 100, 99, 1], ['LGT-1003', 40, 40, 0], ['LGT-1004', 25, 24, 1], ['LGT-1006', 8, 8, 0]], remarks: 'Minor carton damage noted at gate.' },
  { no: 90, date: '2026-11-20', poNo: 45, status: 'Verified', rows: [['ELE-3001', 200, 198, 2], ['ELE-3012', 400, 400, 0]], remarks: 'Two wire rolls damaged — debit note raised.' },
  { no: 91, date: '2026-10-20', poNo: 40, status: 'Verified', rows: [['LGT-1004', 60, 60, 0], ['LGT-1005', 250, 248, 2], ['LGT-1008', 180, 180, 0]], remarks: 'Two tube lights found faulty and replaced by supplier.' },
  { no: 92, date: '2026-11-02', poNo: 43, status: 'Verified', rows: [['POL-2001', 20, 20, 0], ['POL-2003', 100, 99, 1]], remarks: 'One bracket short; adjusted in next lot.' },
  { no: 93, date: '2026-09-15', poNo: 35, status: 'Verified', rows: [['LGT-1001', 120, 120, 0], ['LGT-1004', 50, 49, 1], ['LGT-1006', 10, 10, 0], ['LGT-1003', 60, 60, 0]], remarks: 'One street light damaged in transit; replacement requested.' },
  { no: 98, date: '2026-09-12', poNo: 52, status: 'Verified', rows: [['LGT-1003', 40, 40, 0], ['LGT-1005', 150, 149, 1], ['LGT-1002', 700, 700, 0], ['POL-2004', 150, 150, 0]], remarks: 'One tube light short; adjusted in next lot.' },
  { no: 94, date: '2026-10-24', poNo: 41, status: 'Verified', rows: [['FLP-5001', 8, 8, 0], ['FLP-5002', 25, 24, 1], ['FLP-5005', 25, 25, 0], ['FLP-5006', 10, 10, 0]], remarks: 'One junction box replaced.' },
  { no: 95, date: '2026-10-10', poNo: 39, status: 'Verified', rows: [['ELE-3002', 180, 180, 0], ['ELE-3004', 250, 248, 2], ['ELE-3005', 50, 50, 0]], remarks: 'Two MCBs found faulty at inspection.' },
  { no: 96, date: '2026-09-30', poNo: 37, status: 'Verified', rows: [['POL-2001', 10, 10, 0], ['POL-2002', 15, 14, 1], ['POL-2005', 400, 400, 0]], remarks: 'One tubular pole rejected — primer damage.' },
  { no: 97, date: '2026-09-05', poNo: 34, status: 'Verified', rows: [['ELE-3001', 150, 149, 1], ['ELE-3002', 120, 120, 0], ['ELE-3011', 150, 150, 0]], remarks: 'One wire roll short length.' },
]

export const grns: GRN[] = grnSeeds.map((s) => {
  const po = poByNo.get(s.poNo)!
  const items: GRNItem[] = s.rows.map(([code, received, accepted, damaged]) => {
    const p = productByCode.get(code)!
    return { productId: p.id, name: p.name, received, accepted, damaged }
  })
  return {
    id: docId('GRN', s.no),
    date: s.date,
    poId: po.id,
    supplierName: po.supplierName,
    items,
    status: s.status,
    remarks: s.remarks,
  }
})

/* ------------------------------------------------------------------ */
/* Supplier payments                                                   */
/* ------------------------------------------------------------------ */

interface PaymentSeed {
  no: number
  poNo: number
  date: string
  dueDate: string
  method: PaymentMethod
  status: PaymentStatus
  reference: string
  note: string
}

const paymentSeeds: PaymentSeed[] = [
  { no: 151, poNo: 21, date: '2026-06-15', dueDate: '2026-06-30', method: 'NEFT', status: 'Paid', reference: 'UTR 4428910077', note: 'Full settlement against invoice.' },
  { no: 152, poNo: 22, date: '2026-07-01', dueDate: '2026-07-15', method: 'NEFT', status: 'Paid', reference: 'UTR 4490512233', note: 'Lighting lot cleared.' },
  { no: 153, poNo: 25, date: '2026-07-22', dueDate: '2026-08-05', method: 'RTGS', status: 'Paid', reference: 'UTR 4522881900', note: 'Fan season procurement settled.' },
  { no: 154, poNo: 27, date: '2026-08-10', dueDate: '2026-08-20', method: 'Cheque', status: 'Paid', reference: 'CHQ 660412', note: 'Cheque realised on 12 Aug.' },
  { no: 155, poNo: 29, date: '2026-08-25', dueDate: '2026-09-05', method: 'NEFT', status: 'Paid', reference: 'UTR 4618340211', note: 'Cable purchase settled.' },
  { no: 156, poNo: 31, date: '2026-09-10', dueDate: '2026-09-20', method: 'NEFT', status: 'Paid', reference: 'UTR 4670128845', note: 'Industrial range cleared.' },
  { no: 157, poNo: 34, date: '2026-09-22', dueDate: '2026-10-03', method: 'RTGS', status: 'Paid', reference: 'UTR 4699145078', note: 'Monthly wire settlement.' },
  { no: 158, poNo: 36, date: '2026-10-08', dueDate: '2026-10-18', method: 'UPI', status: 'Paid', reference: 'UPI 338277120045', note: 'Paid via UPI business account.' },
  { no: 159, poNo: 37, date: '2026-10-18', dueDate: '2026-10-25', method: 'NEFT', status: 'Paid', reference: 'UTR 4761300194', note: 'Pole accessories cleared.' },
  { no: 160, poNo: 39, date: '2026-10-28', dueDate: '2026-11-06', method: 'NEFT', status: 'Paid', reference: 'UTR 4798842170', note: 'Festive stock settled.' },
  { no: 161, poNo: 40, date: '2026-10-30', dueDate: '2026-11-10', method: 'RTGS', status: 'Paid', reference: 'UTR 4801120938', note: 'Street light lot settled.' },
  { no: 162, poNo: 43, date: '2026-11-20', dueDate: '2026-12-05', method: 'NEFT', status: 'Paid', reference: 'UTR 4895127741', note: 'Paid ahead of due date.' },
  { no: 164, poNo: 46, date: '2026-11-26', dueDate: '2026-12-11', method: 'NEFT', status: 'Paid', reference: 'UTR 4903388122', note: 'Mixed lighting lot settled.' },
  { no: 165, poNo: 45, date: '2026-11-20', dueDate: '2026-11-24', method: 'NEFT', status: 'Pending', reference: 'Awaiting release', note: 'Overdue — release after director sign-off.' },
  { no: 166, poNo: 47, date: '2026-11-22', dueDate: '2026-12-05', method: 'RTGS', status: 'Processing', reference: 'Batch 2026-11-22/3', note: 'Bank batch processing in progress.' },
  { no: 167, poNo: 42, date: '2026-11-24', dueDate: '2026-12-10', method: 'NEFT', status: 'Pending', reference: 'Awaiting GRN', note: 'Hold until second lot is received.' },
  { no: 168, poNo: 52, date: '2026-09-30', dueDate: '2026-10-10', method: 'NEFT', status: 'Paid', reference: 'UTR 4682231097', note: 'Festival lighting stock settled.' },
]

export const supplierPayments: SupplierPayment[] = paymentSeeds.map((s) => {
  const po = poByNo.get(s.poNo)!
  const totals = orderTotals(po.items)
  return {
    id: docId('PAY', s.no),
    date: s.date,
    dueDate: s.dueDate,
    supplierName: po.supplierName,
    poId: po.id,
    amount: round2(totals.total),
    method: s.method,
    reference: s.reference,
    note: s.note,
    status: s.status,
  }
})

/* ------------------------------------------------------------------ */
/* Sales orders, invoices and shipments                                */
/* ------------------------------------------------------------------ */

interface SOSeed {
  date: string
  delivery: string
  customer: string
  items: ItemSpec[]
  status: SOStatus
  notes: string
  inv?: { paidPct: number; dueDays: number }
  ship?: { status: ShipmentStatus; dispatch: string; expected: string; remarks: string }
}

const soSeeds: SOSeed[] = [
  // June
  { date: '2026-06-05', delivery: '2026-06-09', customer: 'CUS-002', items: [['POL-2001', 20], ['POL-2002', 12], ['POL-2003', 60], ['POL-2004', 80]], status: 'Delivered', notes: 'Street light pole supply — Perundurai panchayat site.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-06-07', expected: '2026-06-09', remarks: 'Unloaded at site with crane support.' } },
  { date: '2026-06-12', delivery: '2026-06-14', customer: 'CUS-001', items: [['LGT-1001', 70], ['LGT-1002', 500], ['LGT-1005', 100], ['ELE-3001', 100], ['ELE-3004', 200], ['FAN-6001', 60]], status: 'Delivered', notes: 'Monthly retail counter replenishment.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-06-13', expected: '2026-06-14', remarks: 'Delivered to shop godown.' } },
  { date: '2026-06-15', delivery: '2026-06-18', customer: 'CUS-007', items: [['LGT-1004', 12], ['ELE-3004', 100], ['ELE-3010', 120]], status: 'Delivered', notes: 'Small contractor order for Tiruppur site.', inv: { paidPct: 1, dueDays: 15 } },
  { date: '2026-06-20', delivery: '2026-06-24', customer: 'CUS-004', items: [['ELE-3012', 400], ['FLP-5004', 200], ['ELE-3009', 60], ['ELE-3006', 40], ['ELE-3011', 100]], status: 'Delivered', notes: 'Mill rewiring — cable and glands.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-06-27', delivery: '2026-06-29', customer: 'CUS-003', items: [['FAN-6001', 40], ['FAN-6004', 30], ['LGT-1008', 80], ['ELE-3007', 250], ['ELE-3008', 100], ['LGT-1005', 100]], status: 'Delivered', notes: 'Retail stock transfer.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-06-28', expected: '2026-06-29', remarks: 'Received by store supervisor.' } },
  { date: '2026-06-28', delivery: '2026-07-01', customer: 'CUS-006', items: [['ELE-3003', 60], ['ELE-3005', 30], ['DBX-4003', 20]], status: 'Delivered', notes: 'Workshop DB replacement.', inv: { paidPct: 1, dueDays: 30 } },
  // July
  { date: '2026-07-03', delivery: '2026-07-06', customer: 'CUS-006', items: [['ELE-3002', 120], ['ELE-3004', 200], ['DBX-4003', 25], ['ELE-3006', 20]], status: 'Delivered', notes: 'Plant maintenance order.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-07-04', expected: '2026-07-06', remarks: 'Gate pass verified at plant security.' } },
  { date: '2026-07-06', delivery: '2026-07-09', customer: 'CUS-005', items: [['LGT-1001', 40], ['LGT-1002', 400], ['ELE-3008', 150], ['ELE-3011', 120], ['ELE-3009', 40]], status: 'Delivered', notes: 'Agro store lighting refit.', inv: { paidPct: 1, dueDays: 15 } },
  { date: '2026-07-10', delivery: '2026-07-13', customer: 'CUS-001', items: [['LGT-1003', 30], ['LGT-1004', 20], ['FAN-6002', 30], ['LGT-1001', 50]], status: 'Delivered', notes: 'Retail lighting display stock.', inv: { paidPct: 1, dueDays: 15 } },
  { date: '2026-07-17', delivery: '2026-07-22', customer: 'CUS-002', items: [['POL-2001', 15], ['POL-2002', 12], ['POL-2005', 200]], status: 'Delivered', notes: 'Pole and earthing strip for site.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-07-20', expected: '2026-07-22', remarks: 'Delivery acknowledged by site engineer.' } },
  { date: '2026-07-24', delivery: '2026-07-27', customer: 'CUS-004', items: [['DBX-4004', 4], ['FLP-5002', 20], ['ELE-3012', 400], ['FLP-5001', 5]], status: 'Delivered', notes: 'Mill panel board replacement.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-07-30', delivery: '2026-08-02', customer: 'CUS-003', items: [['FAN-6001', 60], ['ELE-3001', 60], ['ELE-3010', 150]], status: 'Delivered', notes: 'Counter stock for August.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-08-01', expected: '2026-08-02', remarks: 'Delivered along with monthly stock run.' } },
  // August
  { date: '2026-08-05', delivery: '2026-08-08', customer: 'CUS-006', items: [['ELE-3003', 50], ['ELE-3005', 40], ['ELE-3004', 300], ['ELE-3006', 30]], status: 'Delivered', notes: 'Workshop switchgear order.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-08-12', delivery: '2026-08-14', customer: 'CUS-001', items: [['LGT-1002', 500], ['LGT-1005', 150], ['FAN-6001', 45], ['LGT-1001', 60], ['ELE-3007', 300]], status: 'Delivered', notes: 'Retail replenishment.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-08-13', expected: '2026-08-14', remarks: 'Received by R. Sivakumar.' } },
  { date: '2026-08-18', delivery: '2026-08-23', customer: 'CUS-002', items: [['POL-2001', 18], ['POL-2002', 15], ['POL-2003', 70]], status: 'Delivered', notes: 'Pole lot for housing colony work.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-08-20', expected: '2026-08-23', remarks: 'Second trip required for remaining brackets.' } },
  { date: '2026-08-20', delivery: '2026-08-24', customer: 'CUS-007', items: [['ELE-3002', 60], ['ELE-3010', 200], ['ELE-3008', 100]], status: 'Delivered', notes: 'Conduit and wiring for contract job.', inv: { paidPct: 1, dueDays: 15 } },
  { date: '2026-08-24', delivery: '2026-08-28', customer: 'CUS-004', items: [['FLP-5001', 8], ['FLP-5005', 30], ['DBX-4005', 10], ['ELE-3011', 150]], status: 'Delivered', notes: 'Flameproof fittings for hazardous area.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-08-29', delivery: '2026-08-31', customer: 'CUS-003', items: [['FAN-6004', 50], ['FAN-6002', 25], ['LGT-1008', 100]], status: 'Delivered', notes: 'Retail fans and downlights.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-08-30', expected: '2026-08-31', remarks: 'Delivered in full.' } },
  // September
  { date: '2026-09-03', delivery: '2026-09-07', customer: 'CUS-006', items: [['ELE-3012', 600], ['ELE-3009', 80], ['DBX-4002', 15], ['FLP-5006', 10]], status: 'Delivered', notes: 'LT cable laying for new shed.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-09-05', expected: '2026-09-07', remarks: 'Cable drums delivered and checked.' } },
  { date: '2026-09-09', delivery: '2026-09-12', customer: 'CUS-001', items: [['LGT-1003', 35], ['LGT-1001', 80], ['LGT-1002', 600], ['FAN-6001', 50]], status: 'Delivered', notes: 'Festival season lighting stock.', inv: { paidPct: 1, dueDays: 15 } },
  { date: '2026-09-16', delivery: '2026-09-20', customer: 'CUS-002', items: [['POL-2001', 20], ['POL-2004', 100], ['POL-2005', 150]], status: 'Delivered', notes: 'Pole supply — phase 2.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-09-18', expected: '2026-09-20', remarks: 'Phase 2 poles accepted at site.' } },
  { date: '2026-09-22', delivery: '2026-09-25', customer: 'CUS-004', items: [['FLP-5002', 30], ['FLP-5003', 40], ['ELE-3006', 40]], status: 'Delivered', notes: 'Weatherproof fittings for dyeing unit.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-09-24', delivery: '2026-09-27', customer: 'CUS-002', items: [['POL-2002', 10], ['POL-2003', 50], ['POL-2004', 150], ['POL-2006', 100]], status: 'Delivered', notes: 'Pole accessories top-up.', inv: { paidPct: 1, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-09-25', expected: '2026-09-27', remarks: 'Accessories delivered to site store.' } },
  { date: '2026-09-28', delivery: '2026-10-01', customer: 'CUS-007', items: [['ELE-3004', 250], ['ELE-3007', 400], ['ELE-3010', 300], ['ELE-3008', 150], ['FAN-6003', 20]], status: 'Delivered', notes: 'Apartment wiring contract.', inv: { paidPct: 0, dueDays: 30 } },
  { date: '2026-09-30', delivery: '2026-10-03', customer: 'CUS-003', items: [['LGT-1004', 15], ['LGT-1008', 120], ['FAN-6001', 30]], status: 'Delivered', notes: 'Retail stock.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-10-01', expected: '2026-10-03', remarks: 'Delivered with October stock run.' } },
  // October
  { date: '2026-10-06', delivery: '2026-10-09', customer: 'CUS-006', items: [['ELE-3002', 150], ['ELE-3005', 50], ['DBX-4004', 4]], status: 'Delivered', notes: 'Panel board and wiring for expansion.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-10-13', delivery: '2026-10-16', customer: 'CUS-001', items: [['LGT-1004', 25], ['LGT-1003', 40], ['LGT-1002', 700], ['FAN-6002', 40]], status: 'Delivered', notes: 'Deepavali retail stock.', inv: { paidPct: 1, dueDays: 15 }, ship: { status: 'Delivered', dispatch: '2026-10-14', expected: '2026-10-16', remarks: 'Received in good condition.' } },
  { date: '2026-10-19', delivery: '2026-10-24', customer: 'CUS-002', items: [['POL-2001', 16], ['POL-2002', 12], ['POL-2003', 80]], status: 'Delivered', notes: 'Street lighting poles — final phase.', inv: { paidPct: 0.5, dueDays: 30 }, ship: { status: 'Delivered', dispatch: '2026-10-21', expected: '2026-10-24', remarks: 'Advance received; balance on completion.' } },
  { date: '2026-10-24', delivery: '2026-10-28', customer: 'CUS-004', items: [['FLP-5001', 10], ['FLP-5002', 25], ['FLP-5006', 12], ['ELE-3011', 200]], status: 'Delivered', notes: 'Hazardous area upgrade.', inv: { paidPct: 1, dueDays: 30 } },
  { date: '2026-10-27', delivery: '2026-10-30', customer: 'CUS-005', items: [['FAN-6004', 40], ['FAN-6003', 25], ['LGT-1007', 20], ['ELE-3009', 40]], status: 'Delivered', notes: 'Counter stock for October close.', inv: { paidPct: 0.6, dueDays: 15 } },
  { date: '2026-10-29', delivery: '2026-11-02', customer: 'CUS-007', items: [['ELE-3010', 400], ['ELE-3008', 200], ['ELE-3007', 500], ['ELE-3009', 50]], status: 'Shipped', notes: 'Contract site material — Tiruppur.', inv: { paidPct: 0.5, dueDays: 30 }, ship: { status: 'Delayed', dispatch: '2026-10-31', expected: '2026-11-03', remarks: 'Awaiting site clearance at Tiruppur.' } },
  { date: '2026-10-31', delivery: '2026-11-04', customer: 'CUS-003', items: [['FAN-6001', 100], ['FAN-6004', 80], ['FAN-6002', 40]], status: 'Invoiced', notes: 'Fans and exhausts for retail counters.', inv: { paidPct: 0, dueDays: 30 } },
  // November
  { date: '2026-11-04', delivery: '2026-11-08', customer: 'CUS-006', items: [['ELE-3003', 60], ['DBX-4002', 18], ['ELE-3004', 300]], status: 'Invoiced', notes: 'Workshop maintenance stock.', inv: { paidPct: 0.4, dueDays: 30 }, ship: { status: 'Preparing', dispatch: '2026-11-30', expected: '2026-12-03', remarks: 'Invoice raised; dispatch planned 30 Nov.' } },
  { date: '2026-11-11', delivery: '2026-11-15', customer: 'CUS-001', items: [['LGT-1001', 160], ['LGT-1005', 260], ['FAN-6001', 80], ['ELE-3001', 160]], status: 'Shipped', notes: 'November retail replenishment.', inv: { paidPct: 0, dueDays: 30 }, ship: { status: 'In Transit', dispatch: '2026-11-26', expected: '2026-11-30', remarks: 'Vehicle TN 33 C 8842 departed Erode on 26 Nov.' } },
  { date: '2026-11-17', delivery: '2026-11-22', customer: 'CUS-002', items: [['POL-2001', 22], ['POL-2004', 120]], status: 'Invoiced', notes: 'Poles for ongoing site.', inv: { paidPct: 0, dueDays: 30 } },
  { date: '2026-11-21', delivery: '2026-11-26', customer: 'CUS-004', items: [['FLP-5003', 50], ['FLP-5004', 200], ['ELE-3011', 150]], status: 'Confirmed', notes: 'Weatherproof refit — awaiting dispatch schedule.' },
  { date: '2026-11-26', delivery: '2026-12-01', customer: 'CUS-003', items: [['FAN-6004', 40], ['LGT-1008', 100], ['LGT-1002', 400]], status: 'Confirmed', notes: 'December counter stock.' },
  { date: '2026-11-27', delivery: '2026-12-02', customer: 'CUS-007', items: [['ELE-3004', 150], ['ELE-3007', 300]], status: 'Pending Confirmation', notes: 'Received via phone — awaiting written confirmation.' },
]

const transporters = [
  'Kongu Roadways, Erode',
  'Sri Kumaran Transport, Erode',
  'TN Cargo Movers, Coimbatore',
  'Cauvery Freight Carriers, Salem',
  'Bhavani Express Logistics, Erode',
]
const vehicles = ['TN 33 C 4521', 'TN 33 AB 7734', 'TN 38 AZ 1187', 'TN 33 BX 9024', 'TN 37 CX 5561', 'TN 33 M 3312']
const drivers = ['K. Muthusamy', 'R. Palanisamy', 'S. Kaliyappan', 'M. Rajendran', 'V. Senthil', 'A. Devarajan']
const driverPhones = ['+91 98432 88210', '+91 98651 20934', '+91 94430 77152', '+91 97890 44216', '+91 96004 11835', '+91 90952 33147']

export const salesOrders: SalesOrder[] = []
export const invoices: Invoice[] = []
export const shipments: Shipment[] = []

let soNo = 101
let invNo = 301
let shpNo = 411

soSeeds.forEach((s, idx) => {
  const id = docId('SO', soNo++)
  const customer = customerById.get(s.customer)!
  const totals = orderTotals(buildItems(s.items))
  const so: SalesOrder = {
    id,
    date: s.date,
    expectedDate: s.delivery,
    customerId: s.customer,
    customerName: customer.name,
    items: buildItems(s.items),
    status: s.status,
    notes: s.notes,
  }

  if (s.inv) {
    const invId = docId('INV', invNo++)
    const dueDays = s.inv.dueDays ?? 30
    const invDate = isoAdd(s.date, 1)
    const dueDate = isoAdd(invDate, dueDays)
    const amountPaid = round2(totals.total * s.inv.paidPct)
    let status: InvoiceStatus
    if (s.inv.paidPct >= 1) status = 'Paid'
    else if (s.inv.paidPct > 0) status = 'Partially Paid'
    else if (dueDate < DEMO_TODAY) status = 'Overdue'
    else status = 'Unpaid'
    invoices.push({
      id: invId,
      date: invDate,
      dueDate,
      customerId: s.customer,
      customerName: customer.name,
      soId: id,
      items: so.items,
      subtotal: totals.subtotal,
      taxTotal: totals.taxTotal,
      total: totals.total,
      amountPaid,
      status,
    })
    so.invoiceId = invId
  }

  if (s.ship) {
    const shpId = docId('SHP', shpNo++)
    const totalQty = so.items.reduce((sum, it) => sum + it.qty, 0)
    const delivered = s.ship.status === 'Delivered'
    shipments.push({
      id: shpId,
      soId: id,
      customerName: customer.name,
      destination: customer.location,
      transporter: transporters[idx % transporters.length],
      vehicleNo: vehicles[idx % vehicles.length],
      driverName: drivers[idx % drivers.length],
      driverPhone: driverPhones[idx % driverPhones.length],
      dispatchDate: s.ship.dispatch,
      expectedDate: s.ship.expected,
      status: s.ship.status,
      packages: Math.max(1, Math.ceil(totalQty / 25)),
      weightKg: Math.round(totalQty * 1.8),
      remarks: s.ship.remarks,
      ...(delivered
        ? { deliveredOn: s.ship.expected, receivedBy: customer.contactPerson }
        : {}),
    })
    so.shipmentId = shpId
  }

  salesOrders.push(so)
})

/* ------------------------------------------------------------------ */
/* Tasks                                                               */
/* ------------------------------------------------------------------ */

export const tasks: Task[] = [
  { id: 'TSK-001', title: 'Release overdue payment to Kongu Cable & Switchgear', due: '2026-11-24', priority: 'High', tag: 'Payments', done: false },
  { id: 'TSK-002', title: 'Approve PO-2026-0050 (poles for Kongu Builders site)', due: '2026-11-29', priority: 'High', tag: 'Approvals', done: false },
  { id: 'TSK-003', title: 'Follow up with Texcity Spinning Mills on overdue invoice', due: '2026-11-26', priority: 'High', tag: 'Collections', done: false },
  { id: 'TSK-004', title: 'Record GRN for PO-2026-0042 (fan second lot)', due: '2026-11-30', priority: 'Medium', tag: 'Inward', done: false },
  { id: 'TSK-005', title: 'Verify 2 recorded goods receipt notes', due: '2026-12-01', priority: 'Medium', tag: 'Inward', done: false },
  { id: 'TSK-006', title: 'Plan December lighting stock with Sunlight Electricals', due: '2026-12-03', priority: 'Low', tag: 'Procurement', done: false },
]

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const defaultSettings: Settings = {
  companyName: 'Sri Ganesh Agencies',
  tagline: 'Your Trusted Partner in Electrical Solutions',
  udyamRegistration: 'UDYAM-TN-07-0004181',
  addressLine: 'No. 1, 2, Avigna Enclave, Kaliyappa Street',
  city: 'Erode',
  state: 'Tamil Nadu',
  pincode: '638002',
  phone: '+91 80722 21538',
  email: '',
  gstin: '33ADAPG2323F2ZD',
  invoicePrefix: 'INV',
  lowStockThreshold: 20,
  notifications: { lowStock: true, approvals: true, payments: true },
}

function isoAdd(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/* ------------------------------------------------------------------ */
/* Initial demo state                                                  */
/* ------------------------------------------------------------------ */

export function createInitialState(): DemoState {
  return {
    products: structuredClone(products),
    suppliers: structuredClone(suppliers),
    customers: structuredClone(customers),
    purchaseOrders: structuredClone(purchaseOrders),
    grns: structuredClone(grns),
    supplierPayments: structuredClone(supplierPayments),
    salesOrders: structuredClone(salesOrders),
    invoices: structuredClone(invoices),
    shipments: structuredClone(shipments),
    tasks: structuredClone(tasks),
    settings: structuredClone(defaultSettings),
  }
}
