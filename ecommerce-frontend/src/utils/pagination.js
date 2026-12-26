// Follow DRF's "next" links until every page is loaded, without duplicates
export async function fetchAll(client, url) {
  const items = new Map()
  let next = url

  while (next) {
    const { data } = await client.get(next)

    for (const item of data.results ?? data) items.set(item.id, item)

    // Keep only path and query, so the configured API host is always used
    next = data.next
      ? new URL(data.next).pathname + new URL(data.next).search
      : null
  }

  return [...items.values()]
}
