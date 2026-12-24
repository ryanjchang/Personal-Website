import { lazy, Suspense } from 'react'
import { Notebook } from './notebook/Notebook'
import { SIMPLE_ROUTE_PATH } from './simple/constants'

// Routes:
//   /            the notebook (the site)
//   /simple      the same content as one plain page (rewritten to index.html in vercel.json)
// The simple page loads on demand so it stays out of the main bundle.
const SimplePage = lazy(() => import('./simple/SimplePage'))

const pathname = window.location.pathname.replace(/\/+$/, '') // "/simple/" counts as "/simple"

function App() {
  if (pathname === SIMPLE_ROUTE_PATH) {
    return (
      <Suspense fallback={null}>
        <SimplePage />
      </Suspense>
    )
  }
  return <Notebook />
}

export default App
