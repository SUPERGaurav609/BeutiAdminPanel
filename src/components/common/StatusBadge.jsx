const VARIANT_CLASSES = {
  Active: 'bg-[#e3f5e9] text-[#1f7a3e]',
  Delivered: 'bg-[#e3f5e9] text-[#1f7a3e]',
  Success: 'bg-[#e3f5e9] text-[#1f7a3e]',
  Approved: 'bg-[#e3f5e9] text-[#1f7a3e]',
  Resolved: 'bg-[#e3f5e9] text-[#1f7a3e]',
  Processing: 'bg-[#fdf1dc] text-[#b4690e]',
  Pending: 'bg-[#fef3c7] text-[#b45309]',
  'In Progress': 'bg-[#fdf1dc] text-[#b4690e]',
  Shipped: 'bg-[#ede9fe] text-[#6d28d9]',
  'Out for Delivery': 'bg-[#e0f2fe] text-[#0369a1]',
  Open: 'bg-[#fee2e2] text-[#b91c1c]',
  Inactive: 'bg-[#f3ece5] text-[#6f645e]',
  Cancelled: 'bg-[#fee2e2] text-[#b91c1c]',
  Rejected: 'bg-[#fee2e2] text-[#b91c1c]',
  Failed: 'bg-[#fee2e2] text-[#b91c1c]',
  Blocked: 'bg-[#fee2e2] text-[#b91c1c]',
  Refunded: 'bg-[#ede9fe] text-[#6d28d9]',
}

function StatusBadge({ status }) {
  const classes = VARIANT_CLASSES[status] || 'bg-[#f3ece5] text-[#4b3c38]'
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  )
}

export default StatusBadge
