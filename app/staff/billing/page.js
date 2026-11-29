'use client';
import { useState } from 'react';
import { useStaff } from '@/lib/staffContext';
import StaffPageIntro from '@/components/StaffPageIntro';
import { BillItem, ReceiptItem } from '@/components/Sheets';
import { billState, calc, conv, money, paidOf } from '@/lib/util';

export default function Billing() {
  const { bills, txns, settings, open } = useStaff();
  const [tab, setTab] = useState('invoice');
  const [f, setF] = useState('all');
  const [q, setQ] = useState('');
  const s = q.toLowerCase();
  const cur = settings.base || 'MVR';
  const invoices = bills.filter((b) => b.kind === 'invoice');
  const outstanding = invoices.reduce((a, b) => a + conv(Math.max(0, calc(b, settings).total - paidOf(b, txns, settings.fx)), b.currency, cur, settings.fx), 0);
  const unpaidN = invoices.filter((b) => billState(b, txns, settings)[0] !== 'Paid').length;
  let L = [];
  if (tab === 'receipt') {
    L = txns.filter((t) => t.type === 'in' && t.receipt_no && (!s || [t.payer, t.note, t.receipt_no].join(' ').toLowerCase().includes(s)));
  } else {
    L = bills.filter((b) => b.kind === tab && (!s || [b.customer, b.no, b.phone].join(' ').toLowerCase().includes(s)))
      .filter((b) => tab !== 'invoice' || f === 'all' || billState(b, txns, settings)[0] === f)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.seq || 0) - (a.seq || 0));
  }
  return (
    <>
      <StaffPageIntro eyebrow="DOCUMENTS & PAYMENTS" title="Simple billing, all in one place" description="Create a quotation, issue an invoice and record payments without losing track of balances."
        tips={['Start with a quotation when guests need a price before booking.', 'Create an invoice for the amount due, then record payments against it.', 'Receipts appear when a payment is recorded. Open any document to print or share it.']}>
        <button className="btn" type="button" onClick={() => open('billForm', { kind: 'quote' })}>+ Quotation</button>
        <button className="btn" type="button" onClick={() => open('payment', { link: {}, kind: 'Full payment' })}>+ Receipt</button>
        <button className="btn coral" type="button" onClick={() => open('billForm', { kind: 'invoice' })}>+ Invoice</button>
      </StaffPageIntro>
      <div className="kpis staff-billing-kpis">
        <div className="kpi"><b>{unpaidN}</b><span>Invoices not fully paid</span></div>
        <div className="kpi"><b className={outstanding ? 'out' : ''}>{money(outstanding, cur)}</b><span>Remaining balances</span></div>
      </div>
      <div className="card">
        <div className="seg staff-module-tabs" role="group" aria-label="Billing document types" style={{ marginBottom: 10 }}>
          {[['invoice', 'Invoices'], ['quote', 'Quotations'], ['receipt', 'Receipts']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} aria-pressed={tab === k} type="button" onClick={() => setTab(k)}>{l}</button>)}
        </div>
        <input type="search" placeholder="Find a guest or document number…" aria-label="Search billing documents" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 10 }} />
        {tab === 'invoice' ? (
          <div className="seg" style={{ marginBottom: 6 }}>
            {['all', 'Unpaid', 'Partially paid', 'Paid'].map((k) => <button key={k} className={f === k ? 'on' : ''} aria-pressed={f === k} type="button" onClick={() => setF(k)}>{k === 'all' ? 'All' : k}</button>)}
          </div>
        ) : null}
        {L.length ? <div className="list">{tab === 'receipt' ? L.map((t) => <ReceiptItem key={t.id} t={t} />) : L.map((b) => <BillItem key={b.id} b={b} />)}</div>
          : <div className="empty">Nothing here yet</div>}
        {tab === 'receipt' ? <p className="small muted">Receipts are made automatically each time you record a payment or deposit.</p> : null}
      </div>
    </>
  );
}
