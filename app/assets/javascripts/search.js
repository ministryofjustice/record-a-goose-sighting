/**
 * Static two-scope search.
 *
 * The index is generated at build time from the page catalogue and the
 * authoritative registries. This file performs no network request other than
 * loading that index. The default scope excludes known answers; reference
 * identifiers are available only when the visitor explicitly chooses the
 * reference scope.
 */
(function () {
  'use strict'

  var form = document.getElementById('site-search-form')
  if (!form) return

  var input = document.getElementById('site-search-input')
  var results = document.getElementById('site-search-results')
  var status = document.getElementById('site-search-status')
  var count = document.getElementById('site-search-count')
  var scopes = form.querySelectorAll('input[name="scope"]')
  var indexUrl = form.getAttribute('data-index-url')
  var entries = []
  var ready = false

  function normalise (value) {
    return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  }

  function scope () {
    var selected = form.querySelector('input[name="scope"]:checked')
    return selected ? selected.value : 'site'
  }

  function score (entry, tokens) {
    var title = normalise(entry.title)
    var summary = normalise(entry.summary)
    var identifiers = (entry.identifiers || []).map(normalise)
    var keywords = (entry.keywords || []).map(normalise)
    var total = 0

    for (var index = 0; index < tokens.length; index += 1) {
      var token = tokens[index]
      var matched = false

      if (identifiers.indexOf(token) !== -1) {
        total += 12
        matched = true
      }
      if (title === token) {
        total += 10
        matched = true
      } else if (title.indexOf(token) !== -1) {
        total += 6
        matched = true
      }
      if (summary.indexOf(token) !== -1) {
        total += 2
        matched = true
      }
      if (keywords.some(function (keyword) { return keyword.indexOf(token) !== -1 })) {
        total += 1
        matched = true
      }
      if (!matched) return -1
    }

    return total
  }

  function setStatus (message) {
    if (status) status.textContent = message
  }

  function render (matches, query) {
    results.textContent = ''
    results.setAttribute('aria-busy', 'false')

    matches.slice(0, 40).forEach(function (entry) {
      var item = document.createElement('li')
      var heading = document.createElement('h2')
      var link = document.createElement('a')
      var meta = document.createElement('p')
      var summary = document.createElement('p')

      link.href = entry.path
      link.textContent = entry.title
      heading.appendChild(link)
      item.appendChild(heading)

      meta.className = 'goose-meta'
      meta.textContent = entry.section + ' · ' + entry.type
      item.appendChild(meta)

      summary.textContent = entry.summary
      item.appendChild(summary)

      results.appendChild(item)
    })

    var label = scope() === 'site' ? 'website' : 'reference'
    if (matches.length === 0) {
      setStatus('No results for “' + query + '” in the ' + label + ' scope.')
    } else if (matches.length > 40) {
      setStatus('Showing the first 40 of ' + matches.length + ' results for “' + query + '” in the ' + label + ' scope.')
    } else {
      setStatus(matches.length + (matches.length === 1 ? ' result' : ' results') + ' for “' + query + '” in the ' + label + ' scope.')
    }
    if (count) count.textContent = String(matches.length)
  }

  function updateUrl (query) {
    if (!window.history || !window.history.replaceState) return
    var url = new URL(window.location.href)
    if (query) url.searchParams.set('q', query)
    else url.searchParams.delete('q')
    url.searchParams.set('scope', scope())
    window.history.replaceState({}, '', url)
  }

  function run (query) {
    var cleaned = String(query || '').trim()
    updateUrl(cleaned)

    if (!cleaned) {
      results.textContent = ''
      if (count) count.textContent = '0'
      setStatus('Enter a word or identifier to search.')
      return
    }

    if (!ready) {
      setStatus('The search index is still loading.')
      return
    }

    var tokens = normalise(cleaned).split(/\s+/).filter(Boolean)
    var currentScope = scope()
    var matches = entries
      .filter(function (entry) { return entry.scope === currentScope })
      .map(function (entry) {
        return { entry: entry, score: score(entry, tokens) }
      })
      .filter(function (match) { return match.score >= 0 })
      .sort(function (first, second) {
        return second.score - first.score || first.entry.title.localeCompare(second.entry.title)
      })
      .map(function (match) { return match.entry })

    render(matches, cleaned)
  }

  function load () {
    if (!indexUrl || typeof window.fetch !== 'function') {
      setStatus('Search is unavailable in this browser. Use the static site index below.')
      return
    }

    setStatus('Loading the search index…')
    window.fetch(indexUrl, { credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('Search index request failed')
        return response.json()
      })
      .then(function (index) {
        entries = index.entries || []
        ready = true
        var params = new URLSearchParams(window.location.search)
        var query = params.get('q') || ''
        var requestedScope = params.get('scope')
        if (requestedScope === 'reference' || requestedScope === 'site') {
          var inputScope = form.querySelector('input[name="scope"][value="' + requestedScope + '"]')
          if (inputScope) inputScope.checked = true
        }
        if (input && query) input.value = query
        if (query) run(query)
        else {
          var siteCount = entries.filter(function (entry) { return entry.scope === 'site' }).length
          var referenceCount = entries.filter(function (entry) { return entry.scope === 'reference' }).length
          setStatus('Search ' + siteCount + ' website entries or ' + referenceCount + ' reference entries.')
          if (count) count.textContent = '0'
        }
      })
      .catch(function () {
        setStatus('The search index could not be loaded. Use the static site index below.')
      })
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault()
    run(input ? input.value : '')
  })

  Array.prototype.forEach.call(scopes, function (radio) {
    radio.addEventListener('change', function () {
      run(input ? input.value : '')
    })
  })

  load()
})()
