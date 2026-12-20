import { Scrapbook } from './Scrapbook'
import layout from './layout.json'

// The free-form scrapbook board at /?board (editor: /?board&edit on the dev server).
export default function Board() {
  return <Scrapbook layout={layout} />
}
