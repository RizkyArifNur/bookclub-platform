import { test, expect } from 'bun:test'
import { extractText, calcReadMinutes, wordCount } from './story-content'

const para = (text: string) => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
})

test('extractText: single paragraph', () => {
  const doc = { type: 'doc', content: [para('Hello world')] }
  expect(extractText(doc).trim()).toBe('Hello world')
})

test('extractText: multiple paragraphs', () => {
  const doc = { type: 'doc', content: [para('First'), para('Second')] }
  const text = extractText(doc)
  expect(text).toContain('First')
  expect(text).toContain('Second')
})

test('extractText: horizontalRule produces no text', () => {
  const doc = { type: 'doc', content: [{ type: 'horizontalRule' }] }
  expect(extractText(doc).trim()).toBe('')
})

test('extractText: text node with marks', () => {
  const doc = {
    type: 'doc',
    content: [{
      type: 'paragraph',
      content: [{ type: 'text', text: 'bold', marks: [{ type: 'bold' }] }],
    }],
  }
  expect(extractText(doc).trim()).toBe('bold')
})

test('wordCount: empty document', () => {
  const doc = { type: 'doc', content: [] }
  expect(wordCount(doc)).toBe(0)
})

test('wordCount: single short paragraph', () => {
  const doc = { type: 'doc', content: [para('Hello world')] }
  expect(wordCount(doc)).toBe(2)
})

test('wordCount: multiple paragraphs', () => {
  const doc = { type: 'doc', content: [para('Hello world'), para('Third word')] }
  expect(wordCount(doc)).toBe(4)
})

test('calcReadMinutes: minimum 1 for short content', () => {
  const doc = { type: 'doc', content: [para('Short')] }
  expect(calcReadMinutes(doc)).toBe(1)
})

test('calcReadMinutes: 200 words = 1 minute', () => {
  const doc = { type: 'doc', content: [para(Array(200).fill('kata').join(' '))] }
  expect(calcReadMinutes(doc)).toBe(1)
})

test('calcReadMinutes: 400 words = 2 minutes', () => {
  const doc = { type: 'doc', content: [para(Array(400).fill('kata').join(' '))] }
  expect(calcReadMinutes(doc)).toBe(2)
})
