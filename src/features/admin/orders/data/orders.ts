import type { GovernorateKey } from "../../../../core/constants/governorates"
import { SHIPPING_FEE } from "../../../../core/constants/shipping"
import { MOCK_PRODUCTS } from "../../../products/data/products"
import type { OrderStatus } from "../constants/orders"
import type { Order, OrderItem } from "../types"

interface MockCustomer {
  name: string
  phone: string
  governorate: GovernorateKey
  city: string
  address: string
  notes?: string
}

const CUSTOMERS: MockCustomer[] = [
  { name: "Karim El-Sayed", phone: "+201012345678", governorate: "cairo", city: "New Cairo", address: "Street 9, Building 44, Floor 3, Apt 12", notes: "Call before arrival, ring doorbell #4." },
  { name: "Nouran Mansour", phone: "+201098765432", governorate: "giza", city: "Sheikh Zayed", address: "Beverly Hills compound, Villa 18" },
  { name: "Youssef Hamdy", phone: "+201145678912", governorate: "cairo", city: "Maadi", address: "Road 9, Building 12, Apt 4" },
  { name: "Laila Soliman", phone: "+201066778855", governorate: "cairo", city: "Nasr City", address: "Abbas El-Akkad St, Building 7, Floor 5" },
  { name: "Tamer Hegazy", phone: "+201512345678", governorate: "giza", city: "Dokki", address: "Tahrir St, Building 21, Apt 9" },
  { name: "Salma Fathy", phone: "+201099881122", governorate: "cairo", city: "Heliopolis", address: "Korba, Street 12, Building 3", notes: "Preferred delivery after 5 PM." },
]

const ALL_PACKS = MOCK_PRODUCTS.flatMap((product) =>
  product.packs.map((pack) => ({ product, pack }))
)

const STATUS_PATTERN: OrderStatus[] = [
  "pending", "confirmed", "processing", "shipped", "delivered",
  "delivered", "delivered", "cancelled", "delivered", "shipped",
]

const ORDER_COUNT = 36
const HOUR_MS = 3_600_000

function generateOrders(): Order[] {
  const now = Date.now()

  return Array.from({ length: ORDER_COUNT }, (_, i) => {
    const customer = CUSTOMERS[i % CUSTOMERS.length]

    const items: OrderItem[] = Array.from({ length: (i % 3) + 1 }, (_, k) => {
      const { product, pack } = ALL_PACKS[(i * 3 + k * 5) % ALL_PACKS.length]
      return {
        packId: pack.id,
        productNameEn: product.nameEn,
        productNameAr: product.nameAr,
        pieces: pack.pieces,
        unitPrice: pack.price,
        quantity: ((i + k) % 2) + 1,
      }
    })

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

    return {
      id: `order-${i}`,
      orderNumber: `CTR-${1001 + ORDER_COUNT - 1 - i}`,
      customerName: customer.name,
      phone: customer.phone,
      governorate: customer.governorate,
      city: customer.city,
      address: customer.address,
      notes: customer.notes,
      status: STATUS_PATTERN[i % STATUS_PATTERN.length],
      items,
      subtotal,
      shippingFee: SHIPPING_FEE,
      total: subtotal + SHIPPING_FEE,
      createdAt: new Date(now - i * 7 * HOUR_MS).toISOString(),
    }
  })
}


export const ordersStore: Order[] = generateOrders()