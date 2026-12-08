// Small map inside the request form: tap a road segment to select it
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

function SegmentPickerMap({ segments, selectedId, onSelect }) {
    const located = segments.filter(sg => sg.latitude != null && sg.longitude != null)

    if (located.length === 0) {
        return (
            <div style={s.hint}>
                The map is not available yet: no road segment has coordinates. Ask the admin to add latitude and longitude.
            </div>
        )
    }

    const center = [
        located.reduce((a, sg) => a + sg.latitude, 0) / located.length,
        located.reduce((a, sg) => a + sg.longitude, 0) / located.length,
    ]
    const selected = located.find(sg => String(sg.id) === String(selectedId))

    return (
        <div style={{ marginTop: '0.5rem' }}>
            <div style={s.hint}>Or tap a road segment on the map</div>
            <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={s.map}>
                <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {located.map(sg => {
                    const isSelected = String(sg.id) === String(selectedId)
                    return (
                        <CircleMarker
                            key={sg.id}
                            center={[sg.latitude, sg.longitude]}
                            radius={isSelected ? 12 : 8}
                            pathOptions={{ color: '#fff', weight: 2, fillColor: isSelected ? '#dc2626' : '#2563eb', fillOpacity: 0.9 }}
                            eventHandlers={{ click: () => onSelect(sg.id) }}
                        >
                            <Tooltip>{sg.name}</Tooltip>
                        </CircleMarker>
                    )
                })}
            </MapContainer>
            {selected && <div style={s.selected}>Selected: {selected.name}</div>}
        </div>
    )
}

const s = {
    hint: { fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.35rem' },
    map: { height: '220px', width: '100%', borderRadius: '8px' },
    selected: { fontSize: '0.8rem', color: '#065f46', fontWeight: '600', marginTop: '0.35rem' },
}

export default SegmentPickerMap