import {
  BellRing,
  CreditCard,
  Home,
  LayoutGrid,
  MessageSquareWarning,
  Package,
  Percent,
  RefreshCw,
  ShoppingBag,
  UserCog,
  Users,
} from 'lucide-react'

export const SIDEBAR_MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: Home },
  {
    id: 'categories',
    label: 'Manage Categories',
    path: '/categories',
    icon: LayoutGrid,
  },
  {
    id: 'products',
    label: 'Products & Pricing',
    path: '/products',
    icon: Package,
  },
  {
    id: 'offers-coupons',
    label: 'Offers & Coupons',
    path: '/offers-coupons',
    icon: Percent,
  },
  {
    id: 'orders',
    label: 'Orders & Tracking',
    path: '/orders',
    icon: ShoppingBag,
  },
  {
    id: 'payments',
    label: 'Payments & Transactions',
    path: '/payments',
    icon: CreditCard,
  },
  {
    id: 'users',
    label: 'Users / Customers',
    path: '/users',
    icon: Users,
  },
  {
    id: 'complaints',
    label: 'Enquiries',
    path: '/complaints',
    icon: MessageSquareWarning,
  },
  {
    id: 'refunds',
    label: 'Refunds & Cancellations',
    path: '/refunds',
    icon: RefreshCw,
  },
  {
    id: 'notifications',
    label: 'Push Notifications',
    path: '/notifications',
    icon: BellRing,
  },
  {
    id: 'profile',
    label: 'My Profile & Security',
    path: '/profile',
    icon: UserCog,
  },
]
