import React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  fullName?: string; email?: string; phone?: string; city?: string; topic?: string; message?: string; pdfUrl?: string
}

const Email = ({ fullName, email, phone, city, topic, message, pdfUrl }: Props) => (
  <Html lang="nl" dir="ltr">
    <Head />
    <Preview>Nieuw contactformulier van {fullName ?? 'een bezoeker'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Nieuw contactformulier</Heading>
        <Section style={box}>
          <Text style={p}><b>Naam:</b> {fullName ?? '-'}</Text>
          <Text style={p}><b>E-mail:</b> {email ?? '-'}</Text>
          <Text style={p}><b>Telefoon:</b> {phone || '-'}</Text>
          <Text style={p}><b>Gemeente:</b> {city || '-'}</Text>
          <Text style={p}><b>Onderwerp:</b> {topic || '-'}</Text>
          <Text style={{ ...p, whiteSpace: 'pre-wrap' }}><b>Bericht:</b><br />{message ?? ''}</Text>
        </Section>
        {pdfUrl ? <Button href={pdfUrl} style={btn}>Download pdf</Button> : null}
        <Text style={small}>Antwoorden op deze e-mail gaat rechtstreeks naar de contactpersoon.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Nieuw contactformulier – ${d['fullName'] ?? 'bezoeker'}`,
  displayName: 'Contactformulier (pdf)',
  previewData: { fullName: 'Jan Peeters', email: 'jan@example.com', phone: '0470 00 00 00', city: 'Wevelgem', topic: 'Budget', message: 'Ik wil graag een afspraak.', pdfUrl: 'https://zadiassure.com' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { color: '#0B1B33', fontSize: '22px' }
const box = { backgroundColor: '#f6f7f9', borderRadius: '10px', padding: '12px 16px' }
const p = { color: '#0B1B33', fontSize: '14px', margin: '4px 0' }
const btn = { backgroundColor: '#F97316', color: '#ffffff', padding: '12px 20px', borderRadius: '8px', fontWeight: 600, marginTop: '18px' }
const small = { color: '#6b7280', fontSize: '12px', marginTop: '18px' }
