export function getCellId(lng, lat, cellSize = 0.001) {
    const x = Math.floor(lng / cellSize)
    const y = Math.floor(lat / cellSize)

    return `${x}_${y}`
}

export function addToGrid(grid, whisper, cellSize = 0.001) {
    const cellId = getCellId(whisper.lng, whisper.lat, cellSize)

    return {
        ...grid,
        [cellId]: [
            ...(grid[cellId] || []),
            whisper
        ]
    }
}
export function getAllWhispers(grid) {
    return Object.values(grid).flat()
}

/**
 * Get 1 representative whisper per cell
 */
export function getCellMarkers(grid) {
    return Object.entries(grid).map(([cellId, whispers]) => {
        // pilih whisper pertama (nanti bisa kita upgrade ke ranking)
        const representative = whispers[0]

        return {
            cellId,
            lng: representative.lng,
            lat: representative.lat,
            count: whispers.length,
            whispers, // semua whisper dalam cell
        }
    })
}

export function getCellBounds(lng, lat, cellSize = 0.001) {
    const x = Math.floor(lng / cellSize)
    const y = Math.floor(lat / cellSize)

    const minLng = x * cellSize
    const minLat = y * cellSize

    const maxLng = minLng + cellSize
    const maxLat = minLat + cellSize

    return [
        [minLng, minLat],
        [maxLng, minLat],
        [maxLng, maxLat],
        [minLng, maxLat],
        [minLng, minLat],
    ]
}

export function generateGridLines(bounds, cellSize = 0.001) {
    const [[minLng, minLat], [maxLng, maxLat]] = bounds

    const lines = []

    // Vertical lines
    for (
        let lng = Math.floor(minLng / cellSize) * cellSize;
        lng <= maxLng;
        lng += cellSize
    ) {
        lines.push([
            [lng, minLat],
            [lng, maxLat],
        ])
    }

    // Horizontal lines
    for (
        let lat = Math.floor(minLat / cellSize) * cellSize;
        lat <= maxLat;
        lat += cellSize
    ) {
        lines.push([
            [minLng, lat],
            [maxLng, lat],
        ])
    }

    return lines
}