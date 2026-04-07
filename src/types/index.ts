export type Category = {
  id: string
  name: string
  created_at: string
}

export type Product = {
  id: string
  name: string
  description: string | null
  price: number
  category_id: string | null
  category?: Category | null
  images: string[]
  stock: number
  active: boolean
  created_at: string
  updated_at: string
}

export type Sale = {
  id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
  customer_name: string | null
  customer_phone: string | null
  notes: string | null
  sold_at: string
  product?: Product | null
}

export type DashboardStats = {
  total_revenue: number
  total_sales: number
  total_products: number
  active_products: number
  monthly_revenue: MonthlyRevenue[]
  top_products: TopProduct[]
}

export type MonthlyRevenue = {
  month: string
  revenue: number
  sales: number
}

export type TopProduct = {
  product_name: string
  total_sold: number
  total_revenue: number
}
