// 기기 안 저장소(IndexedDB). 사진과 저장본을 나눠 담는다.
let opening: Promise<IDBDatabase> | null = null
function open() {
  return (opening ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('lwh', 1)
    r.onupgradeneeded = () => { for (const n of ['save', 'photo']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n) }
    r.onsuccess = () => ok(r.result)
    r.onerror = () => { opening = null; no(r.error) }
  }))
}
type Box = 'save' | 'photo'
async function run<T>(box: Box, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((ok, no) => {
    const tx = db.transaction(box, mode), q = f(tx.objectStore(box))
    tx.oncomplete = () => ok(q.result)
    tx.onerror = tx.onabort = () => no(tx.error)
  })
}
export const get = <T,>(box: Box, key: string) => run<T | undefined>(box, 'readonly', (s) => s.get(key))
export const put = (box: Box, key: string, v: unknown) => run(box, 'readwrite', (s) => s.put(v, key))
export const del = (box: Box, key: string) => run(box, 'readwrite', (s) => s.delete(key))
export const keys = (box: Box) => run(box, 'readonly', (s) => s.getAllKeys()) as Promise<string[]>
