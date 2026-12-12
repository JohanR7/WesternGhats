import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import './styles/payment.css'

const API = 'http://localhost:3002'

const LOGO_URL =
  'https://raw.githubusercontent.com/azure-2k4/WesternGhatsBrochure/d2edb106ea36ae4d9b6fe6ae23cf4fe9aaed42e4/Jun%2010%2C%202026%2C%2011_58_03%20AM.png'

// Shown when the API hasn't been wired up to return line-item detail yet.
const PLACEHOLDER_ITEMS = [
  { name: 'Wild Mango Pickle', size: '250 ml', qty: 1, price: 379 },
  { name: 'Tulsi Honey', size: '250 ml', qty: 1, price: 499 },
]
const PLACEHOLDER_PAID_AMOUNT = 99

function formatPrice(n) {
  return `₹${Number(n).toLocaleString('en-IN')}`
}

function Brand() {
  const [logoError, setLogoError] = useState(false)
  return (
    <div className="pay-brand">
      {!logoError ? (
        <img src={LOGO_URL} alt="Atmranya" onError={() => setLogoError(true)} />
      ) : (
        <span className="pay-brand-fallback">🌿</span>
      )}
      <span className="pay-brand-name">Atmranya</span>
    </div>
  )
}

function Shell({ children }) {
  return (
    <div className="pay-page">
      <Brand />
      <div className="pay-card">{children}</div>
    </div>
  )
}

export default function PaymentPage() {
  const [params] = useSearchParams()
  const orderId = params.get('orderId')

  const [payInfo, setPayInfo] = useState(null) // { amount, rzpOrderId, key, customer, items?, paidAmount? }
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState(null) // 'paying' | 'success' | 'error' | 'already_paid'
  const [errMsg, setErrMsg] = useState('')

  const shortId = orderId?.split('-')[0]?.toUpperCase()

  useEffect(() => {
    if (!orderId) {
      setLoading(false)
      return
    }

    fetch(`${API}/api/orders/${orderId}/prepare-payment`)
      .then((r) => r.json())
      .then((d) => {
        if (d.paid) {
          setStatus('already_paid')
        } else {
          setPayInfo(d)
        }
        setLoading(false)
      })
      .catch(() => {
        setErrMsg('Could not load payment details. Please try again.')
        setLoading(false)
      })
  }, [orderId])

  function handlePay() {
    if (!window.Razorpay) {
      setErrMsg('Payment gateway not loaded. Please refresh the page.')
      return
    }
    if (!payInfo?.key || !payInfo?.rzpOrderId) {
      setErrMsg('Payment configuration missing. Please refresh.')
      return
    }
    setStatus('paying')
    setErrMsg('')

    const rzp = new window.Razorpay({
      key: payInfo.key,
      order_id: payInfo.rzpOrderId,
      amount: Math.round(payInfo.amount * 100),
      currency: 'INR',
      name: 'Atmranya',
      description: `Final Payment — Order #${shortId}`,
      prefill: {
        name: payInfo.customer?.name || '',
        email: payInfo.customer?.email || '',
        contact: payInfo.customer?.whatsapp || '',
      },
      theme: { color: '#b8933f' },
      handler: async function (response) {
        try {
          const res = await fetch(`${API}/api/payments/verify-final`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          })
          const data = await res.json()
          if (res.ok) {
            setStatus('success')
          } else {
            setStatus('error')
            setErrMsg(data.error || 'Payment verification failed.')
          }
        } catch {
          setStatus('error')
          setErrMsg('Network error during verification. Please contact support.')
        }
      },
      modal: { ondismiss: () => setStatus(null) },
    })
    rzp.open()
  }

  if (!orderId) {
    return (
      <Shell>
        <div className="pay-status-icon error">✕</div>
        <h1 className="pay-heading">Invalid Payment Link</h1>
        <p className="pay-subtext">
          This link is missing required information. Please use the link from your
          confirmation email or WhatsApp message.
        </p>
      </Shell>
    )
  }

  if (status === 'success' || status === 'already_paid') {
    const isSuccess = status === 'success'
    return (
      <Shell>
        <div className="pay-status-icon success">✓</div>
        <h1 className="pay-heading">
          {isSuccess ? 'Payment Successful' : 'Payment Already Completed'}
        </h1>
        <p className="pay-subtext">
          {isSuccess
            ? 'Thank you! Your remaining balance has been received and your order is confirmed for shipping.'
            : 'Your remaining balance has already been received and confirmed for shipping.'}{' '}
          A confirmation email with your invoice has been sent.
        </p>
        <div className="pay-order-box">
          <div className="pay-order-label">Order Reference</div>
          <div className="pay-order-id">#{shortId}</div>
        </div>
        <a href="/track" className="pay-track-link">
          Track your order →
        </a>
      </Shell>
    )
  }

  if (loading) {
    return (
      <Shell>
        <p className="pay-loading">Loading your order…</p>
      </Shell>
    )
  }

  const items = payInfo?.items?.length ? payInfo.items : PLACEHOLDER_ITEMS
  const usingPlaceholderItems = !payInfo?.items?.length
  const paidAmount =
    typeof payInfo?.paidAmount === 'number' ? payInfo.paidAmount : PLACEHOLDER_PAID_AMOUNT
  const dueAmount = payInfo?.amount

  return (
    <Shell>
      <h1 className="pay-heading">Confirm Shipping</h1>
      <p className="pay-subtext">
        Pay the remaining balance to confirm shipping of your pre-booked order.
      </p>
      <div className="pay-order-ref">
        Order Reference <strong>#{shortId}</strong>
      </div>

      <div className="pay-items">
        {items.map((item, i) => (
          <div className="pay-item-row" key={i}>
            <div>
              <div className="pay-item-name">{item.name}</div>
              <div className="pay-item-meta">
                {item.size} · Qty {item.qty}
              </div>
            </div>
            <div className="pay-item-price">{formatPrice(item.price * item.qty)}</div>
          </div>
        ))}
      </div>
      {usingPlaceholderItems && (
        <p className="pay-items-placeholder-note">
          Item details shown are illustrative — your order confirmation has the full list.
        </p>
      )}

      <div className="pay-summary">
        <div className="pay-summary-row paid">
          <span>Already Paid (Pre-booking)</span>
          <span>{formatPrice(paidAmount)}</span>
        </div>
        <div className="pay-summary-row due">
          <span>Amount Due</span>
          <span>{dueAmount != null ? formatPrice(dueAmount) : '—'}</span>
        </div>
      </div>

      <button className="pay-btn" onClick={handlePay} disabled={status === 'paying' || dueAmount == null}>
        {status === 'paying'
          ? 'Processing…'
          : `Pay ${dueAmount != null ? formatPrice(dueAmount) : ''} Now`}
      </button>
      {errMsg && <div className="pay-error-msg">{errMsg}</div>}
      <p className="pay-secure-note">🔒 Secured by Razorpay</p>
    </Shell>
  )
}
