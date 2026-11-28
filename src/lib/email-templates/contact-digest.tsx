import React from 'react'
import { Body, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Item { fullName: string; email: string; createdAt: string; pdfUrl: string }
interface Props { items?: Item[] }

const Email = ({ items = [] }: Props) => (
  <Html lang="nl" dir="ltr">
    <Head />
    <Preview>{`${items.length} contactformulier(en) in de voorbije 24 uur`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Dagelijks overzicht contactformulieren</Heading>
        <Text style={p}>{items.length} inzending(en) in de voorbije 24 uur:</Text>
        {items.map((i) => (
          <Text key={i.pdfUrl} style={p}>
            • {new Date(i.createdAt).toLocaleString('nl-BE', { timeZone: 'Europe/Brussels' })} — {i.fullName} ({i.email}) — <Link href={i.pdfUrl} style={link}>pdf</Link>
          </Text>
        ))}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Dagelijks overzicht: ${(d['items'] ?? []).length} contactformulier(en)`,
  displayName: 'Dagelijks overzicht contactformulieren',
  previewData: { items: [{ fullName: 'Jan Peeters', email: 'jan@example.com', createdAt: new Date().toISOString(), pdfUrl: 'https://zadiassure.com' }] },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { color: '#0B1B33', fontSize: '20px' }
const p = { color: '#0B1B33', fontSize: '14px', margin: '6px 0' }
const link = { color: '#F97316' }
