import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '../../components/ui/badge.jsx'
import { Input } from '../../components/ui/input.jsx'
import { productRepository } from '../../db/repositories/productRepository.js'
import { formatMoney } from '../../domain/money.js'
import { useCartStore } from '../../store/cartStore.js'

export function ProductSearchPanel() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const addItem = useCartStore(state => state.addItem)
  const inputRef = useRef(null)

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'F2') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    const timer = setTimeout(async () => {
      const found = await productRepository.search(query, true)
      setResults(found)
      setLoading(false)
    }, 200)

    return () => clearTimeout(timer)
  }, [query])

  function handleAdd(product) {
    if (product.currentStock <= 0) {
      toast.warning(`Stok ${product.name} habis`)
      return
    }

    addItem(product)
    toast.success(`${product.name} ditambahkan`, { duration: 1500 })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            className="pl-8 font-mono"
            placeholder="Cari produk / SKU... (F2)"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {loading && <div className="text-center text-muted-foreground text-sm py-4">Mencari...</div>}
        {!loading && query && results.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-4">Produk tidak ditemukan</div>
        )}
        {!loading && !query && (
          <div className="text-center text-muted-foreground text-sm py-8">
            Ketik nama atau SKU produk untuk mencari
          </div>
        )}
        {results.map(product => (
          <button
            key={product.id}
            onClick={() => handleAdd(product)}
            className="w-full text-left p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{product.sku}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-sm font-semibold text-primary">{formatMoney(product.sellPrice)}</p>
                <Badge variant={product.currentStock > 0 ? 'outline' : 'destructive'} className="text-xs">
                  Stok: {product.currentStock}
                </Badge>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
