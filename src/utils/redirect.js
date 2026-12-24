/**
 * Where to go after login or sign-up: the page that asked for login, or checkout.
 * Only our own pages ("/orders"), never another website ("//other.com").
 */
export function afterLogin(route) {
  const target = String(route.query.redirect ?? '')
  return /^\/(?![/\\])/.test(target) ? target : { name: 'checkout' }
}
