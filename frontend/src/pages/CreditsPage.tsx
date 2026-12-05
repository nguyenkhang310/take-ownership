import credits from '../../../seed/images/CREDITS.md?raw'
import { Panel } from '../components/ui'

// Turns a markdown link "[text](url)" into its parts.
function parseLink(cell: string) {
  const m = cell.match(/\[(.*?)\]\((.*?)\)/)
  return m ? { text: m[1], href: m[2] } : { text: cell.replaceAll('`', ''), href: null }
}

export function CreditsPage() {
  const rows = credits
    .split('\n')
    .filter((l) => l.startsWith('| `'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))

  return (
    <div className="container-shop max-w-[960px] pb-16">
      <h1 className="mt-8 text-[32px] font-semibold tracking-[-0.02em]">Ghi nhận ảnh</h1>
      <p className="mt-1.5 max-w-[640px] text-[15px] leading-relaxed text-muted">
        Ảnh thiết bị lấy từ Wikimedia Commons, được thu nhỏ về cạnh dài 1024 px. Mỗi ảnh giữ nguyên giấy phép gốc.
      </p>
      <Panel className="mt-6 overflow-hidden">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-canvas/70 text-[13px] text-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Thiết bị</th>
              <th className="px-6 py-3 font-medium">Tác giả</th>
              <th className="px-6 py-3 font-medium">Giấy phép</th>
              <th className="px-6 py-3 font-medium">Nguồn</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([, device, author, license, source]) => {
              const lic = parseLink(license)
              const src = parseLink(source)
              return (
                <tr key={device} className="border-t border-canvas">
                  <td className="px-6 py-3.5 font-medium">{device}</td>
                  <td className="px-6 py-3.5">{author}</td>
                  <td className="px-6 py-3.5">
                    {lic.href ? (
                      <a href={lic.href} target="_blank" rel="noreferrer" className="text-cerulean-ink hover:underline">
                        {lic.text}
                      </a>
                    ) : (
                      lic.text
                    )}
                  </td>
                  <td className="max-w-[280px] truncate px-6 py-3.5">
                    {src.href ? (
                      <a href={src.href} target="_blank" rel="noreferrer" className="text-cerulean-ink hover:underline">
                        {src.text}
                      </a>
                    ) : (
                      src.text
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
