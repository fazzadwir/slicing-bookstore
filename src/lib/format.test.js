import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldFromError, kapital, rupiah, tanggal } from './format.js'

test('rupiah tanpa desimal', () => {
  assert.equal(rupiah(85000), 'Rp85.000')
  assert.equal(rupiah(132000), 'Rp132.000')
  assert.equal(rupiah(0), 'Rp0')
})

test('tanggal format Indonesia', () => {
  assert.equal(tanggal('2026-12-04T10:00:00Z'), '4 Des 2026')
})

test('fieldFromError membaca kata pertama', () => {
  assert.equal(fieldFromError('title wajib diisi'), 'title')
  assert.equal(fieldFromError('password minimal 8 karakter'), 'password')
  assert.equal(fieldFromError('body harus JSON yang valid'), null)
  assert.equal(fieldFromError('internal server error'), null)
})

test('kapital', () => {
  assert.equal(kapital('email sudah dipakai'), 'Email sudah dipakai')
})
