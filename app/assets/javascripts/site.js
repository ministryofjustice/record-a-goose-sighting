/**
 * Shared enhancements for the accessible site shell.
 *
 * The shell works without JavaScript: navigation, content, tables, charts,
 * maps and static search results are rendered at build time. This file only
 * adds an explicit appearance preference that a visitor can choose.
 */
(function () {
  'use strict'

  var STORAGE_KEY = 'goose-appearance'
  var root = document.documentElement

  function readPreference () {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY)
      return value === 'light' || value === 'dark' ? value : 'system'
    } catch (error) {
      return 'system'
    }
  }

  function apply (value) {
    if (value === 'light' || value === 'dark') {
      root.setAttribute('data-appearance', value)
    } else {
      root.removeAttribute('data-appearance')
    }
  }

  function save (value) {
    try {
      if (value === 'system') {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, value)
      }
    } catch (error) {
      // A blocked storage API must not break the page. The choice still
      // applies for this page view.
    }
  }

  apply(readPreference())

  var form = document.querySelector('[data-appearance-form]')
  if (!form) return

  var status = document.getElementById('appearance-status')
  var current = document.getElementById('appearance-current')

  function labelFor (value) {
    if (value === 'dark') return 'Dark appearance'
    if (value === 'light') return 'Light appearance'
    return 'System appearance'
  }

  function describeSystem () {
    if (!window.matchMedia) return 'your operating system setting'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'your operating system setting, currently dark'
      : 'your operating system setting, currently light'
  }

  function sync () {
    var value = readPreference()
    var input = form.querySelector('input[name="appearance"][value="' + value + '"]')
    if (input) input.checked = true
    if (current) {
      current.textContent = value === 'system'
        ? 'System appearance (' + describeSystem() + ')'
        : labelFor(value)
    }
  }

  form.addEventListener('change', function (event) {
    if (!event.target.matches('input[name="appearance"]')) return
    var value = event.target.value
    apply(value)
    save(value)
    sync()
    if (status) {
      status.textContent = value === 'system'
        ? 'Appearance now follows ' + describeSystem() + '.'
        : labelFor(value) + ' selected and saved for this browser.'
    }
  })

  sync()

  if (window.matchMedia) {
    var query = window.matchMedia('(prefers-color-scheme: dark)')
    var onChange = function () {
      if (readPreference() === 'system') {
        sync()
        if (status) status.textContent = 'System appearance changed to ' + (query.matches ? 'dark' : 'light') + '.'
      }
    }
    if (query.addEventListener) query.addEventListener('change', onChange)
    else if (query.addListener) query.addListener(onChange)
  }
})()
