import { Scrapbook } from './Scrapbook'
import { EMPTY_LAYOUT } from './itemTypes'

// The free-form scrapbook board at /?board (editor: /?board&edit on the dev server).
export default function Board() {
  return <Scrapbook layout={EMPTY_LAYOUT} />
}
