// Map of all requests: status filter, Pins view and a Heatmap (density) view
import { useState, useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Circle, Tooltip, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { getMapPoints } from '../api/mapApi'

const STATUSES = [
    { key: 'PENDING', label: 'Pending', color: '#f59e0b' },
    { key: 'CONFLICT_FLAGGED', label: 'Conflict', color: '#dc2626' },
    { key: 'APPROVED', label: 'Approved', color: '#16a34a' },
    { key: 'IN_PROGRESS', label: 'In progress', color: '#2563eb' },
    { key: 'COMPLETED', label: 'Completed', color: '#6b7280' },
]

// A location with several requests takes the colour of its most important status
const PRIORITY = ['CONFLICT_FLAGGED', 'IN_PROGRESS', 'APPROVED', 'PENDING', 'COMPLETED']

const colorOf = (key) => STATUSES.find(s => s.key === key)?.color || '#6b7280'

// yellow (few requests) -> red (many requests)
const heatColor = (ratio) => {
    const from = [250, 204, 21]
    const to = [220, 38, 38]
    const c = from.map((v, i) => Math.round(v + (to[i] - v) * ratio))
    return `rgb(${c[0]},${c[1]},${c[2]})`
}

function StatusMap({ height = '500px' }) {
    const [points, setPoints] = useState([])
    const [loading, setLoading] = useState(true)
    const [view, setView] = useState('pins')
    const [shown, setShown] = useState(() => new Set(STATUSES.map(s => s.key)))

    useEffect(() => {
        getMapPoints()
            .then(res => setPoints(res.data.data || []))
            .catch(() => setPoints([]))
            .finally(() => setLoading(false))
    }, [])

    const toggle = (key) =>
        setShown(prev => {
            const next = new Set(prev)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            return next
        })

    const statusCounts = useMemo(() => {
        const c = {}
        points.forEach(p => { c[p.status] = (c[p.status] || 0) + 1 })
        return c
    }, [points])

    // One group per location, so requests on the same road do not hide each other
    const groups = useMemo(() => {
        const byLocation = new Map()
        points.filter(p => shown.has(p.status)).forEach(p => {
            const key = `${p.latitude},${p.longitude}`
            if (!byLocation.has(key)) {
                byLocation.set(key, { key, lat: p.latitude, lng: p.longitude, name: p.roadSegmentName, city: p.city, items: [] })
            }
            byLocation.get(key).items.push(p)
        })
        return [...byLocation.values()].map(g => ({
            ...g,
            top: PRIORITY.find(s => g.items.some(i => i.status === s)),
        }))
    }, [points, shown])

    const maxCount = Math.max(1, ...groups.map(g => g.items.length))
    const center = groups.length
        ? [groups.reduce((a, g) => a + g.lat, 0) / groups.length, groups.reduce((a, g) => a + g.lng, 0) / groups.length]
        : [33.6844, 73.0479]

    return (
        <div>
            <div style={s.toolbar}>
                <div style={s.chips}>
                    {STATUSES.map(st => (
                        <label key={st.key} style={{ ...s.chip, opacity: shown.has(st.key) ? 1 : 0.45 }}>
                            <input type="checkbox" checked={shown.has(st.key)} onChange={() => toggle(st.key)} />
                            <span style={{ ...s.dot, background: st.color }} />
                            {st.label} ({statusCounts[st.key] || 0})
                        </label>
                    ))}
                </div>
                <div style={s.toggle}>
                    <button style={view === 'pins' ? s.toggleOn : s.toggleOff} onClick={() => setView('pins')}>Pins</button>
                    <button style={view === 'heat' ? s.toggleOn : s.toggleOff} onClick={() => setView('heat')}>Heatmap</button>
                </div>
            </div>

            <MapContainer key={String(loading)} center={center} zoom={12} style={{ height, width: '100%', borderRadius: '12px' }}>
                <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {view === 'pins' && groups.map(g => (
                    <CircleMarker
                        key={g.key}
                        center={[g.lat, g.lng]}
                        radius={10}
                        pathOptions={{ color: '#fff', weight: 2, fillColor: colorOf(g.top), fillOpacity: 0.95 }}
                    >
                        <Popup>
                            <div style={{ fontWeight: 700 }}>{g.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.4rem' }}>{g.city}</div>
                            {g.items.map(i => (
                                <div key={i.id} style={s.popupRow}>
                                    <span style={{ ...s.dot, background: colorOf(i.status) }} />
                                    {i.departmentName} · {i.workType?.replace(/_/g, ' ')}<br />
                                    <span style={{ color: '#6b7280' }}>{i.status.replace(/_/g, ' ')} · {i.startDate} → {i.endDate}</span>
                                </div>
                            ))}
                        </Popup>
                    </CircleMarker>
                ))}

                {view === 'heat' && groups.map(g => {
                    const color = heatColor(g.items.length / maxCount)
                    return (
                        <Circle
                            key={g.key}
                            center={[g.lat, g.lng]}
                            radius={450}
                            pathOptions={{ color, weight: 1, fillColor: color, fillOpacity: 0.5 }}
                        >
                            <Tooltip>{g.name}: {g.items.length} request{g.items.length === 1 ? '' : 's'}</Tooltip>
                        </Circle>
                    )
                })}
            </MapContainer>

            <div style={s.note}>
                {view === 'heat'
                    ? 'Heatmap: the colour shows how many requests are at a location (yellow = few, red = many). Use the filters to see only some statuses.'
                    : 'Each pin is a road location; its colour is the most important status there. Click a pin to see all its requests.'}
                {!loading && points.length === 0 && ' No requests with a map location yet.'}
            </div>
        </div>
    )
}

const s = {
    toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' },
    chips: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
    chip: { display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '999px', padding: '0.3rem 0.7rem', fontSize: '0.78rem', cursor: 'pointer', color: '#374151' },
    dot: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', marginRight: '0.3rem' },
    toggle: { display: 'flex', gap: '0.25rem' },
    toggleOn: { padding: '0.4rem 0.9rem', background: '#1a1a2e', color: '#fff', border: '1px solid #1a1a2e', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' },
    toggleOff: { padding: '0.4rem 0.9rem', background: '#fff', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '0.8rem', cursor: 'pointer' },
    popupRow: { fontSize: '0.78rem', marginBottom: '0.35rem' },
    note: { fontSize: '0.75rem', color: '#6b7280', marginTop: '0.6rem' },
}

export default StatusMap