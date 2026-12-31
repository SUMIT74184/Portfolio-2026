/**
 * Shuts the vault on the home page, unless this tab has opened it already or the
 * link points at a section. Written into the page as text to run before the first
 * paint, so it can't use anything from outside its own body.
 */
export function shutVault() {
  if (location.pathname !== '/') return
  let open = location.hash !== ''
  try {
    if (open) sessionStorage.setItem('vault', 'open')
    open = open || sessionStorage.getItem('vault') === 'open'
  } catch {
    // Storage is blocked, so the vault is simply shut on every visit.
  }
  if (!open) document.documentElement.dataset.vault = 'shut'
}

export function rememberOpen() {
  try {
    sessionStorage.setItem('vault', 'open')
  } catch {
    // As above.
  }
}

export const removeVault = () => {
  delete document.documentElement.dataset.vault
}
