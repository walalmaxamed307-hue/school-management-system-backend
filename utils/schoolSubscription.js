const PAYMENT_AMOUNT_USD = 10
const PAYMENT_USSD = '*712*686891097*10#'
const PAYMENT_URL = 'tel:*712*686891097*10%23'

function currentBillingMonth(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Mogadishu',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${byType.year}-${byType.month}`
}

function subscriptionState(school, now = new Date()) {
  const month = currentBillingMonth(now)
  // A paid record is valid only for its paid month. Records created before
  // subscriptions existed have no paid-month value, so keep them available
  // until the platform admin explicitly changes their status. This avoids
  // accidentally locking existing schools during deployment.
  const paid = school?.subscriptionStatus !== 'unpaid' &&
    (!school?.subscriptionPaidMonth || school.subscriptionPaidMonth === month)
  return { paid, month, status: paid ? 'paid' : 'unpaid' }
}

function paymentRequiredPayload(role) {
  // Owner-ka iskuulka sidoo kale waa maamule, sidaas darteed wuxuu helayaa
  // isla badhanka lacag-bixinta ee admin-ka.
  const isAdmin = role === 'admin' || role === 'owner'
  return {
    error: isAdmin
      ? 'Si account-ka iskuulkaaga u shaqeeyo, bixi lacagta khidmada system-ka.'
      : 'Sug inta khidmada system-ka uu bixinayo maamulka iskuulkaaga.',
    code: 'subscription_unpaid',
    ...(isAdmin ? { paymentUrl: PAYMENT_URL, paymentUssd: PAYMENT_USSD, paymentAmountUsd: PAYMENT_AMOUNT_USD } : {}),
  }
}

function rejectUnavailableSchool(res, school, role) {
  if (!school || school.isActive === false) {
    res.status(403).json({ error: 'This school account is disabled', code: 'school_disabled' })
    return true
  }
  if (!subscriptionState(school).paid) {
    res.status(403).json(paymentRequiredPayload(role))
    return true
  }
  return false
}

module.exports = {
  PAYMENT_AMOUNT_USD,
  PAYMENT_USSD,
  PAYMENT_URL,
  currentBillingMonth,
  subscriptionState,
  paymentRequiredPayload,
  rejectUnavailableSchool,
}
