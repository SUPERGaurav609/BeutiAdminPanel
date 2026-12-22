import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Calendar,
  ChevronDown,
  IndianRupee,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Users,
  Watch,
} from 'lucide-react'
import { DashboardSkeleton, SkeletonBox } from '../components/common/SkeletonLoader'
import StatusBadge from '../components/common/StatusBadge'
import { adminApi } from '../services/adminApiService'

const PRODUCT_BADGES = [
  { icon: Sparkles, bg: 'bg-gradient-to-br from-[#7c0a16] to-[#4c040b] text-[#f3c66c]' },
  { icon: ShoppingBag, bg: 'bg-gradient-to-br from-[#5d4037] to-[#3e2723] text-[#f3c66c]' },
  { icon: Watch, bg: 'bg-gradient-to-br from-[#2c2523] to-[#171312] text-[#f3c66c]' },
]

const DATE_RANGE_OPTIONS = [
  { label: 'Last 7 Days', value: '7D' },
  { label: 'Last 30 Days', value: '30D' },
  { label: 'Last 90 Days', value: '90D' },
  { label: 'This Year', value: '1Y' },
]

function buildSmoothChartPaths(points, width, height, padX, padY) {
  const maxVal = Math.max(...points.map((p) => p.value), 1000)
  const usableW = width - padX * 2
  const usableH = height - padY * 2

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / Math.max(points.length - 1, 1)) * usableW
    const y = padY + (1 - pt.value / maxVal) * usableH
    return { ...pt, x, y }
  })

  if (coords.length === 0) return { coords: [], linePath: '', areaPath: '' }

  let linePath = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i]
    const next = coords[i + 1]
    const ctrlX = (curr.x + next.x) / 2
    linePath += ` C ${ctrlX} ${curr.y}, ${ctrlX} ${next.y}, ${next.x} ${next.y}`
  }

  const bottomY = height - padY
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${bottomY} L ${coords[0].x} ${bottomY} Z`

  return { coords, linePath, areaPath, maxVal }
}

function Dashboard() {
  const navigate = useNavigate()
  const [timeframe, setTimeframe] = useState('30D')
  const [activePointIndex, setActivePointIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  const [dashboardData, setDashboardData] = useState({
    kpis: {
      totalProducts: 0,
      totalOrders: 0,
      totalCustomers: 0,
      totalRevenue: 0,
    },
    orderStatus: [
      { label: 'Delivered', percent: 0, color: '#5e0710' },
      { label: 'Processing', percent: 0, color: '#d8a657' },
      { label: 'Pending', percent: 0, color: '#efc2bc' },
      { label: 'Cancelled', percent: 0, color: '#d6d3d1' },
    ],
    salesSeries: [],
    recentOrders: [],
    topProducts: [],
  })

  useEffect(() => {
    let active = true
    adminApi
      .getDashboard(timeframe)
      .then((data) => {
        if (active && data) {
          setDashboardData(data)
          setActivePointIndex(Math.max((data.salesSeries?.length || 1) - 1, 0))
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [timeframe])

  const { kpis, orderStatus, salesSeries, recentOrders, topProducts } = dashboardData

  const kpiCards = [
    {
      id: 'products',
      value: Number(kpis.totalProducts).toLocaleString('en-IN'),
      label: 'Total Products',
      theme: 'crimson',
      icon: ShoppingBag,
      sparkPath: 'M0,26 Q18,24 32,18 T64,20 T96,12 T128,16 T160,6',
    },
    {
      id: 'orders',
      value: Number(kpis.totalOrders).toLocaleString('en-IN'),
      label: 'Total Orders',
      theme: 'gold',
      icon: ShoppingBag,
      sparkPath: 'M0,24 Q20,18 36,22 T72,14 T108,16 T140,8 T160,12',
    },
    {
      id: 'customers',
      value: Number(kpis.totalCustomers).toLocaleString('en-IN'),
      label: 'Total Customers',
      theme: 'crimson',
      icon: Users,
      sparkPath: 'M0,26 Q22,22 40,16 T80,20 T115,10 T142,14 T160,8',
    },
    {
      id: 'revenue',
      value: `₹${Number(kpis.totalRevenue).toLocaleString('en-IN')}`,
      label: 'Total Revenue',
      theme: 'gold',
      icon: IndianRupee,
      sparkPath: 'M0,28 Q24,24 44,18 T86,16 T120,10 T146,12 T160,4',
    },
  ]

  const points = salesSeries || []
  const safeIndex = Math.min(activePointIndex, Math.max(points.length - 1, 0))
  const { coords, linePath, areaPath, maxVal = 0 } = buildSmoothChartPaths(
    points,
    620,
    210,
    18,
    18
  )
  const highlighted = coords[safeIndex] || null

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const donutSegments = orderStatus.reduce((acc, item) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0
    const length = (item.percent / 100) * circumference
    acc.push({
      ...item,
      strokeDasharray: `${length} ${circumference - length}`,
      strokeDashoffset: -prevOffset,
      nextOffset: prevOffset + length,
    })
    return acc
  }, [])

  const maxSold = Math.max(...topProducts.map((p) => p.soldCount || 1), 1)
  const formatAxis = (val) =>
    val >= 1000 ? `${Math.round(val / 1000)}k` : `${Math.round(val)}`

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      {/* Welcome Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#3f090e] sm:text-2xl">
            <span>Welcome Back, Admin!</span>
            <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-0.5 text-xs text-[#6f645e] sm:text-sm">
            Here&apos;s what&apos;s happening with your store today.
          </p>
        </div>

        <div className="relative inline-flex items-center self-start sm:self-auto">
          <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-[#6f645e]" />
          <select
            value={timeframe}
            onChange={(e) => {
              setLoading(true)
              setTimeframe(e.target.value)
            }}
            aria-label="Date range"
            className="cursor-pointer appearance-none rounded-lg border border-[#e7ddd3] bg-white py-2 pr-9 pl-9 text-xs font-medium text-[#3b2826] shadow-2xs transition hover:border-[#d4a359] focus:border-[#7c0a16] focus:outline-none sm:text-sm"
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-[#6f645e]" />
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          const isCrimson = card.theme === 'crimson'
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl border border-[#eee4da] bg-white p-4 shadow-[0_6px_20px_rgba(70,20,25,0.04)] transition hover:shadow-[0_10px_24px_rgba(70,20,25,0.08)]"
            >
              <div className="relative z-10 flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm ${
                    isCrimson
                      ? 'bg-gradient-to-br from-[#6b0914] to-[#44040a] text-white'
                      : 'bg-gradient-to-br from-[#e0ab56] to-[#be852e] text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xl font-bold tracking-tight text-[#251817] sm:text-[22px]">
                    {card.value}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-[#756962]">
                      {card.label}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-[#7c0a16]">
                      Live
                    </span>
                  </div>
                </div>
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 160 30"
                preserveAspectRatio="none"
                className="mt-2 h-6 w-full"
              >
                <defs>
                  <linearGradient
                    id={`spark-${card.id}`}
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isCrimson ? '#9f1239' : '#d99b38'}
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="100%"
                      stopColor={isCrimson ? '#9f1239' : '#d99b38'}
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                <path
                  d={`${card.sparkPath} L160,30 L0,30 Z`}
                  fill={`url(#spark-${card.id})`}
                />
                <path
                  d={card.sparkPath}
                  fill="none"
                  stroke={isCrimson ? '#9f1239' : '#d99b38'}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )
        })}
      </section>

      {/* Middle Row: Sales Overview + Order Status */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Sales Overview Chart */}
        <div className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#7c0a16]" strokeWidth={2} />
              <h2 className="text-base font-bold text-[#2b1d1b]">Sales Overview</h2>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#f6efe8] p-1">
              {['7D', '30D', '90D', '1Y'].map((key) => {
                const active = timeframe === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setLoading(true)
                      setTimeframe(key)
                    }}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#6e0914] text-white shadow-xs'
                        : 'text-[#6c6059] hover:text-[#2b1d1b]'
                    }`}
                  >
                    {key}
                  </button>
                )
              })}
            </div>
          </div>

          {loading ? (
            <div className="flex h-[220px] items-end gap-3 pt-6">
              {[45, 70, 55, 85, 65, 92, 75, 60].map((h, idx) => (
                <SkeletonBox
                  key={idx}
                  className="flex-1 rounded-t-lg"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          ) : points.length === 0 ? (
            <div className="flex h-[220px] flex-col items-center justify-center text-center text-xs text-[#7c6f68]">
              <p className="font-medium text-[#4b3c38]">No sales data yet</p>
              <p className="mt-1">Orders placed in this period will appear here.</p>
            </div>
          ) : (
            <div className="mt-4 flex gap-3">
              <div className="flex flex-col justify-between py-3 text-[11px] font-medium text-[#8a7d75]">
                <span>{formatAxis(maxVal)}</span>
                <span>{formatAxis(maxVal * 0.75)}</span>
                <span>{formatAxis(maxVal * 0.5)}</span>
                <span>{formatAxis(maxVal * 0.25)}</span>
                <span>0</span>
              </div>

              <div className="relative min-w-0 flex-1">
                <svg
                  viewBox="0 0 620 210"
                  className="h-[210px] w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c0a16" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#7c0a16" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[18, 61.5, 105, 148.5, 192].map((y) => (
                    <line
                      key={y}
                      x1="18"
                      y1={y}
                      x2="602"
                      y2={y}
                      stroke="#f1e9e1"
                      strokeWidth="1"
                    />
                  ))}

                  <path d={areaPath} fill="url(#salesAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#6e0914"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {highlighted && (
                    <line
                      x1={highlighted.x}
                      y1={highlighted.y}
                      x2={highlighted.x}
                      y2="192"
                      stroke="#b58d7f"
                      strokeDasharray="4 4"
                      strokeWidth="1.2"
                    />
                  )}

                  {coords.map((pt, idx) => {
                    const isActive = idx === safeIndex
                    return (
                      <g
                        key={pt.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setActivePointIndex(idx)}
                        onClick={() => setActivePointIndex(idx)}
                      >
                        <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                        {isActive ? (
                          <>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="6"
                              fill="#ffffff"
                              stroke="#6e0914"
                              strokeWidth="2.5"
                            />
                            <circle cx={pt.x} cy={pt.y} r="2.5" fill="#6e0914" />
                          </>
                        ) : (
                          <circle cx={pt.x} cy={pt.y} r="3.2" fill="#6e0914" />
                        )}
                      </g>
                    )
                  })}
                </svg>

                {highlighted && (
                  <div
                    style={{
                      left: `${(highlighted.x / 620) * 100}%`,
                      top: `${Math.max((highlighted.y / 210) * 100 - 24, 4)}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 rounded-lg border border-[#eadfd5] bg-white px-3 py-1.5 text-center shadow-md"
                  >
                    <p className="text-xs font-bold text-[#2b1d1b]">
                      {highlighted.display}
                    </p>
                    <p className="text-[10px] text-[#7c6f68]">{highlighted.label}</p>
                  </div>
                )}

                <div className="mt-1 flex justify-between px-2 text-[11px] font-medium text-[#8a7d75]">
                  {points.map((pt) => (
                    <span key={pt.label}>{pt.label}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Status Donut Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] xl:col-span-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#7c0a16]" strokeWidth={2} />
            <h2 className="text-base font-bold text-[#2b1d1b]">Order Status</h2>
          </div>

          <div className="my-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f3ece5"
                  strokeWidth="22"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                  />
                ))}
              </svg>
              <div className="absolute text-center">
                <p className="text-lg font-bold text-[#251817]">
                  {Number(kpis.totalOrders).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#7c6f68]">Total Orders</p>
              </div>
            </div>

            <div className="w-full min-w-0 flex-1 space-y-2.5 sm:max-w-[180px]">
              {orderStatus.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[#4b3c38]">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-[#251817] tabular-nums">
                    {Number(item.percent).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="h-1" />
        </div>
      </section>

      {/* Bottom Row: Recent Orders + Top Selling Products */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#7c0a16]" strokeWidth={2} />
              <h2 className="text-base font-bold text-[#2b1d1b]">Recent Orders</h2>
            </div>

            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#7c0a16] transition hover:text-[#4c040b]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7c6f68]">
              No orders recorded yet.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-[#f0e7de] text-[#7c6f68]">
                    <th className="pb-2.5 font-semibold">#Order ID</th>
                    <th className="pb-2.5 font-semibold">Customer</th>
                    <th className="pb-2.5 font-semibold">Amount</th>
                    <th className="pb-2.5 font-semibold">Status</th>
                    <th className="pb-2.5 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ede6]">
                  {recentOrders.map((order) => {
                    const initials = order.customerName
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                    return (
                      <tr key={order._id} className="transition hover:bg-[#fcf8f5]">
                        <td className="py-2.5 font-semibold text-[#3f2c29]">
                          {order.orderNumber}
                        </td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f3e6dd] text-[10px] font-bold text-[#6e0914]">
                              {initials}
                            </span>
                            <span className="font-medium text-[#2b1d1b]">
                              {order.customerName}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 font-semibold text-[#2b1d1b]">
                          ₹{Number(order.amount).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="py-2.5 text-[#6f645e]">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: '2-digit',
                            year: 'numeric',
                          })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Star
                className="h-5 w-5 fill-[#7c0a16] text-[#7c0a16]"
                strokeWidth={1.8}
              />
              <h2 className="text-base font-bold text-[#2b1d1b]">
                Top Selling Products
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#7c0a16] transition hover:text-[#4c040b]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {topProducts.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7c6f68]">
              No products added yet.
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {topProducts.map((product, idx) => {
                const badge = PRODUCT_BADGES[idx % PRODUCT_BADGES.length]
                const Icon = badge.icon
                const progressPct = `${Math.max(
                  15,
                  Math.round(((product.soldCount || 0) / maxSold) * 90)
                )}%`
                return (
                  <div
                    key={product._id}
                    className="flex items-center gap-3.5 rounded-xl border border-[#f2e9e0] bg-[#fcfaf8] p-2.5 transition hover:border-[#e3cfb9]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-xs ${badge.bg}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.85} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#2b1d1b] sm:text-[13px]">
                          {product.name}
                        </p>
                        <span className="shrink-0 text-xs font-bold text-[#2b1d1b]">
                          {Number(product.soldCount || 0).toLocaleString('en-IN')} Sold
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs font-medium text-[#6f645e]">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </p>

                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ede3da]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7c0a16] to-[#4e050d]"
                          style={{ width: progressPct }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
        </>
      )}
    </div>
  )
}

export default Dashboard
