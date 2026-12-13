/**
 * Build-time SVG and table renderers for the accessible wildlife
 * visualisation service and its controlled experiments.
 *
 * These renderers produce static markup from the shared synthetic dataset.
 * Experiment options deliberately change one property at a time so that each
 * variant has a single research purpose. They are not a charting library.
 */
import { formatNumber } from './wildlife.mjs'

const SERIES_STYLES = [
  { className: 'series-0', dash: '', marker: 'circle' },
  { className: 'series-1', dash: '10 6', marker: 'square' },
  { className: 'series-2', dash: '3 5', marker: 'triangle' },
  { className: 'series-3', dash: '14 4 3 4', marker: 'diamond' }
]

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function escapeHtml (value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function marker (style, x, y) {
  if (style.marker === 'square') {
    return `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" class="chart-marker ${style.className}"></rect>`
  }
  if (style.marker === 'triangle') {
    return `<path d="M ${x} ${y - 5} L ${x + 5} ${y + 4} L ${x - 5} ${y + 4} Z" class="chart-marker ${style.className}"></path>`
  }
  if (style.marker === 'diamond') {
    return `<path d="M ${x} ${y - 5} L ${x + 5} ${y} L ${x} ${y + 5} L ${x - 5} ${y} Z" class="chart-marker ${style.className}"></path>`
  }
  return `<circle cx="${x}" cy="${y}" r="4" class="chart-marker ${style.className}"></circle>`
}

function chartSummary (series, labels) {
  return series.map((entry) => {
    const values = entry.values
    const peak = values.reduce((best, value, index) => value > values[best] ? index : best, 0)
    const low = values.reduce((best, value, index) => value < values[best] ? index : best, 0)
    return `${entry.name} peaks in ${labels[peak]} with ${formatNumber(values[peak])} recorded sightings and is lowest in ${labels[low]} with ${formatNumber(values[low])}.`
  }).join(' ')
}

function seriesTable (id, series, labels, caption) {
  const head = series.map((entry) => `<th scope="col">${escapeHtml(entry.name)}</th>`).join('')
  const body = labels.map((label, index) => {
    const cells = series.map((entry) => `<td>${formatNumber(entry.values[index])}</td>`).join('')
    return `<tr><th scope="row">${escapeHtml(label)}</th>${cells}</tr>`
  }).join('')

  return `<div class="goose-table-wrapper" tabindex="0" role="region" aria-label="${escapeHtml(caption)}"><table class="goose-table" id="${id}"><caption>${escapeHtml(caption)}</caption><thead><tr><th scope="col">Month</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`
}

function legend (series, { colourOnly = false } = {}) {
  const items = series.map((entry, index) => {
    const style = SERIES_STYLES[index % SERIES_STYLES.length]
    const description = colourOnly
      ? 'Colour swatch only'
      : `${style.dash ? 'Dashed' : 'Solid'} line, ${style.marker} marker`
    return `<li><span class="goose-chart-legend__swatch ${style.className}" aria-hidden="true"></span><span>${escapeHtml(entry.name)} — ${escapeHtml(description)}</span></li>`
  }).join('')
  return `<ul class="goose-chart-legend">${items}</ul>`
}

/**
 * Line chart. `options` changes exactly one property for an experiment.
 */
export function lineChart ({
  id,
  title,
  description,
  labels = MONTH_SHORT,
  series,
  options = {}
}) {
  const width = 720
  const height = 360
  const margin = { top: 28, right: 132, bottom: 48, left: 64 }
  const plotWidth = width - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom

  const allValues = series.flatMap((entry) => entry.values)
  const observedMax = Math.max(...allValues, 1)
  const observedMin = Math.min(...allValues)
  const yMax = Math.ceil(observedMax / 50) * 50
  let yMin = 0
  if (options.misleadingAxis) {
    yMin = observedMin > 0 ? Math.max(1, Math.floor(observedMin * 0.8)) : 0
  }
  if (yMax === yMin) return '<p>No data is available for this view.</p>'

  const x = (index) => margin.left + (labels.length === 1 ? plotWidth / 2 : (index / (labels.length - 1)) * plotWidth)
  const y = (value) => margin.top + plotHeight - ((value - yMin) / (yMax - yMin)) * plotHeight

  const grid = Array.from({ length: 5 }, (_, index) => {
    const value = yMin + ((yMax - yMin) * index) / 4
    const position = y(value)
    return `<line x1="${margin.left}" y1="${position}" x2="${width - margin.right}" y2="${position}" class="chart-grid"></line>` +
      `<text x="${margin.left - 10}" y="${position + 4}" text-anchor="end" class="chart-axis-label">${formatNumber(Math.round(value))}</text>`
  }).join('')

  const xLabels = labels.map((label, index) =>
    `<text x="${x(index)}" y="${height - margin.bottom + 22}" text-anchor="middle" class="chart-axis-label">${escapeHtml(label)}</text>`
  ).join('')

  const endLabelPositions = series.map((entry, seriesIndex) => ({
    seriesIndex,
    x: x(entry.values.length - 1) + 10,
    y: y(entry.values[entry.values.length - 1]) + 4
  })).sort((first, second) => first.y - second.y)

  for (let index = 1; index < endLabelPositions.length; index += 1) {
    const minimum = endLabelPositions[index - 1].y + 18
    if (endLabelPositions[index].y < minimum) endLabelPositions[index].y = minimum
  }

  const lastLabel = endLabelPositions[endLabelPositions.length - 1]
  const overflow = lastLabel ? lastLabel.y - (height - margin.bottom - 4) : 0
  if (overflow > 0) {
    for (const position of endLabelPositions) position.y -= overflow
  }

  const endLabelY = new Map(endLabelPositions.map((position) => [position.seriesIndex, position]))

  const lines = series.map((entry, seriesIndex) => {
    const style = SERIES_STYLES[seriesIndex % SERIES_STYLES.length]
    const points = entry.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')
    const dash = options.colourOnly ? '' : style.dash
    const stroke = dash ? ` stroke-dasharray="${dash}"` : ''
    const markers = entry.values.map((value, index) => {
      const positionX = x(index)
      const positionY = y(value)
      if (options.hoverOnly) {
        return `<circle cx="${positionX}" cy="${positionY}" r="7" class="chart-point chart-point--hover ${style.className}"><title>${escapeHtml(entry.name)}: ${escapeHtml(labels[index])}, ${formatNumber(value)} sightings</title></circle>`
      }
      return marker(options.colourOnly ? SERIES_STYLES[0] : style, positionX, positionY)
    }).join('')
    const labelPosition = endLabelY.get(seriesIndex)
    const endLabel = options.directLabels === false || options.colourOnly || !labelPosition
      ? ''
      : `<text x="${labelPosition.x}" y="${labelPosition.y}" class="chart-end-label">${escapeHtml(entry.name)}</text>`
    return `<g class="chart-series ${style.className}"><polyline points="${points}" fill="none"${stroke} class="chart-line ${style.className}"></polyline>${markers}${endLabel}</g>`
  }).join('')

  const name = options.omitName
    ? ''
    : ` role="img" aria-labelledby="${id}-title ${id}-desc"`
  const titleMarkup = options.omitName
    ? ''
    : `<title id="${id}-title">${escapeHtml(title)}</title><desc id="${id}-desc">${escapeHtml(description)}</desc>`

  const axisNote = options.misleadingAxis
    ? ''
    : `<p class="goose-chart-axis-note">Vertical axis starts at zero.</p>`

  const scrollStart = options.omitName
    ? ''
    : `<div class="goose-chart__scroll" tabindex="0" role="region" aria-label="${escapeHtml(title)}">`
  const scrollEnd = options.omitName ? '' : '</div>'
  const scrollHint = options.omitName
    ? ''
    : '<p class="goose-chart-scroll-hint">On a narrow screen, scroll the chart horizontally to read every label.</p>'

  return `<figure class="goose-chart" id="${id}">
  ${scrollStart}
  <svg viewBox="0 0 ${width} ${height}"${name} class="goose-chart__svg">
    ${titleMarkup}
    <g aria-hidden="true">
      ${grid}
      ${xLabels}
      <line x1="${margin.left}" y1="${height - margin.bottom}" x2="${width - margin.right}" y2="${height - margin.bottom}" class="chart-axis"></line>
      ${lines}
    </g>
  </svg>
  ${scrollEnd}
  ${legend(series, { colourOnly: Boolean(options.colourOnly) })}
  ${scrollHint}
  ${axisNote}
</figure>`
}

export function lineChartTable ({ id, series, labels = MONTH_SHORT, caption }) {
  return seriesTable(id, series, labels, caption)
}

export function lineChartSummary (series, labels = MONTH_SHORT) {
  return chartSummary(series, labels)
}

/**
 * Horizontal bar chart for regional totals. A single series with direct value
 * labels, so colour is not the only carrier of meaning.
 */
export function barChart ({ id, title, description, rows, selectedLabel = null }) {
  const width = 720
  const rowHeight = 42
  const height = rows.length * rowHeight + 64
  const margin = { top: 28, right: 120, bottom: 24, left: 250 }
  const plotWidth = width - margin.left - margin.right
  const max = Math.max(...rows.map((row) => row.total), 1)

  const bars = rows.map((row, index) => {
    const barWidth = Math.max(2, (row.total / max) * plotWidth)
    const y = margin.top + index * rowHeight
    const selected = selectedLabel !== null && row.label === selectedLabel
    const label = row.label.length > 34 ? `${row.label.slice(0, 33)}…` : row.label
    return `<g class="chart-bar-row${selected ? ' chart-bar-row--selected' : ''}">
      <text x="${margin.left - 12}" y="${y + 20}" text-anchor="end" class="chart-axis-label">${escapeHtml(label)}</text>
      <rect x="${margin.left}" y="${y + 6}" width="${barWidth}" height="22" class="chart-bar${selected ? ' chart-bar--selected' : ''}"></rect>
      <text x="${margin.left + barWidth + 8}" y="${y + 21}" class="chart-value-label">${formatNumber(row.total)}</text>
    </g>`
  }).join('')

  return `<figure class="goose-chart" id="${id}">
  <div class="goose-chart__scroll" tabindex="0" role="region" aria-label="${escapeHtml(title)}">
  <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc" class="goose-chart__svg">
    <title id="${id}-title">${escapeHtml(title)}</title>
    <desc id="${id}-desc">${escapeHtml(description)}</desc>
    <g aria-hidden="true">
      <line x1="${margin.left}" y1="${margin.top - 6}" x2="${margin.left}" y2="${height - margin.bottom}" class="chart-axis"></line>
      ${bars}
    </g>
  </svg>
  </div>
  <p class="goose-chart-scroll-hint">On a narrow screen, scroll the chart horizontally to read every label.</p>
</figure>`
}

export function regionTable ({ rows, caption, selectedLabel = null, id = 'region-totals' }) {
  const body = rows.map((row) => {
    const selected = selectedLabel !== null && row.label === selectedLabel
    return `<tr${selected ? ' class="goose-table__selected"' : ''}><th scope="row">${escapeHtml(row.label)}${selected ? ' <span class="goose-tag">Selected region</span>' : ''}</th><td>${formatNumber(row.total)}</td><td>${formatNumber(row.records)}</td><td>${formatNumber(row.missing)}</td></tr>`
  }).join('')
  return `<div class="goose-table-wrapper" tabindex="0" role="region" aria-label="${escapeHtml(caption)}"><table class="goose-table" id="${id}"><caption>${escapeHtml(caption)}</caption><thead><tr><th scope="col">Region</th><th scope="col">Recorded sightings</th><th scope="col">Records</th><th scope="col">Missing counts</th></tr></thead><tbody>${body}</tbody></table></div>`
}

export function monthlyTableForSpecies ({ id, rows, speciesName, caption }) {
  const body = rows.map((row) => `<tr><th scope="row">${escapeHtml(row.month)}</th><td>${formatNumber(row.total)}</td></tr>`).join('')
  return `<div class="goose-table-wrapper"><table class="goose-table" id="${id}"><caption>${escapeHtml(caption || `Monthly recorded sightings for ${speciesName}`)}</caption><thead><tr><th scope="col">Month</th><th scope="col">${escapeHtml(speciesName)}</th></tr></thead><tbody>${body}</tbody></table></div>`
}

/**
 * Schematic map. Not a geographic information system: no tile server, no
 * external requests, and no pointer-only interaction.
 */
export function schematicMap ({ id, title, description, regions, totals, selectedSlug = null }) {
  const width = 640
  const height = 430
  const maximum = Math.max(...regions.map((region) => totals.get(region.slug)?.total || 0), 1)

  const shapes = regions.map((region) => {
    const total = totals.get(region.slug)?.total || 0
    const selected = region.slug === selectedSlug
    const radius = 16 + (total / maximum) * 12
    const centreX = region.map.x + region.map.width - radius - 8
    const centreY = region.map.y + region.map.height / 2
    return `<g class="map-region${selected ? ' map-region--selected' : ''}">
      <rect x="${region.map.x}" y="${region.map.y}" width="${region.map.width}" height="${region.map.height}" rx="6" class="map-region__shape"></rect>
      <text x="${region.map.x + 10}" y="${region.map.y + 22}" class="map-region__label">${escapeHtml(region.shortName)}</text>
      <circle cx="${centreX}" cy="${centreY}" r="${radius}" class="map-marker"></circle>
      <text x="${centreX}" y="${centreY + 4}" text-anchor="middle" class="map-marker__value">${formatNumber(total)}</text>
      ${selected ? `<text x="${region.map.x + 10}" y="${region.map.y + region.map.height - 10}" class="map-region__selected">Selected region</text>` : ''}
    </g>`
  }).join('')

  return `<figure class="goose-map" id="${id}">
  <div class="goose-map__scroll" tabindex="0" role="region" aria-label="${escapeHtml(title)}">
  <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc" class="goose-map__svg">
    <title id="${id}-title">${escapeHtml(title)}</title>
    <desc id="${id}-desc">${escapeHtml(description)}</desc>
    <g aria-hidden="true">
      <rect x="4" y="4" width="${width - 8}" height="${height - 8}" rx="10" class="map-frame"></rect>
      ${shapes}
    </g>
  </svg>
  </div>
  <p class="goose-chart-scroll-hint">On a narrow screen, scroll the map horizontally to read every label.</p>
  <figcaption>Marker size and the number inside each marker show recorded sightings. A thicker outline and the words “Selected region” identify the current regional view.</figcaption>
</figure>`
}
