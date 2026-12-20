import { lazy, Suspense } from 'react'
import { Notebook } from './notebook/Notebook'

// Routes (query-string based for now):
//   /            the notebook (the site)
//   /?board      the free-form scrapbook board and its editor (?board&edit)
// The board loads on demand so it stays out of the main bundle.
const Board = lazy(() => import('./scrapbook/Board'))

const params = new URLSearchParams(window.location.search)

function App() {
  if (params.has('board')) {
    return (
      <Suspense fallback={null}>
        <Board />
      </Suspense>
    )
  }
  return <Notebook />
}

export default App
