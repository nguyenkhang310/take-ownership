import { Link } from 'react-router-dom'
import { formatVnd } from '../lib/pricing'
import { ProductImage } from '../components/ui'
import type { ChatMessage } from './chatApi'

export function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  return <div className="space-y-4">{messages.map((message) => (
    <div key={message.id} className={'flex flex-col ' + (message.role === 'customer' ? 'items-end' : 'items-start')}>
      <span className="mb-1 text-[12px] text-muted">{message.role === 'customer' ? 'Khách hàng' : message.role === 'seller' ? 'Người bán' : 'Trợ lý'}</span>
      <p className={'max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ' + (message.role === 'customer' ? 'bg-midnight text-white' : 'bg-canvas text-midnight')}>{message.text}</p>
      {message.products?.map((product) => <Link key={product.id} to={'/products/' + product.id} className="mt-2 flex w-full items-center gap-3 rounded-xl bg-canvas p-3 text-midnight hover:bg-rail">
        <ProductImage image={product.image} alt="" className="size-12 shrink-0" />
        <span className="min-w-0 text-[13px]"><b className="block truncate">{product.name}</b><span className="num">{formatVnd(product.price)}</span>
          <span className="block text-muted">Grade {product.grade}{product.battery !== null ? ' · Pin ' + product.battery + '%' : ''}{product.stock === 0 ? ' · Sold out' : ''}</span></span>
      </Link>)}
    </div>
  ))}</div>
}
