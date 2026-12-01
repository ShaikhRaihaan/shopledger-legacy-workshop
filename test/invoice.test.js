const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function calculate(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 invoices mixed 5% and 12% GST from gstRate', function () {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', price: 640, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 6, name: 'A2 Gir Cow Ghee 500ml', price: 450, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  };
  const figures = calculate(order);

  assert.deepEqual(figures.invoice, {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
      { name: 'A2 Gir Cow Ghee 500ml', sku: '-', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, lineTax: 54 }
    ]
  });
  assert.equal(figures.checkout.tax, 86);
  assert.equal(figures.checkout.total, 1176);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice matches checkout pricing', function () {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', price: 640, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', price: 190, qty: 2, hsn: '1512', gstRate: 5 }
    ]
  };
  const figures = calculate(order);

  assert.equal(figures.invoice.subtotal, 1020);
  assert.equal(figures.invoice.tax, 45.9);
  assert.equal(figures.invoice.discount, 102);
  assert.equal(figures.invoice.cgst, 22.95);
  assert.equal(figures.invoice.sgst, 22.95);
  assert.equal(figures.invoice.total, 963.9);
  assert.equal(figures.checkout.discount, 102);
  assert.equal(figures.checkout.tax, 45.9);
  assert.equal(figures.checkout.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice applies the 150 rupee cap', function () {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508', gstRate: 5 }
    ]
  };
  const figures = calculate(order);

  assert.equal(figures.invoice.subtotal, 2240);
  assert.equal(figures.invoice.tax, 104.5);
  assert.equal(figures.invoice.discount, 150);
  assert.equal(figures.invoice.total, 2194.5);
  assert.equal(figures.checkout.discount, 150);
  assert.equal(figures.checkout.tax, 104.5);
  assert.equal(figures.checkout.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 all-18% uncouponed invoice matches checkout', function () {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', price: 140, qty: 1, hsn: '0902', gstRate: 18 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', price: 180, qty: 2, hsn: '2106', gstRate: 18 }
    ]
  };
  const figures = calculate(order);

  assert.equal(figures.invoice.subtotal, 500);
  assert.equal(figures.invoice.discount, 0);
  assert.equal(figures.invoice.tax, 90);
  assert.equal(figures.invoice.cgst, 45);
  assert.equal(figures.invoice.sgst, 45);
  assert.equal(figures.invoice.total, 590);
  assert.equal(figures.checkout.tax, 90);
  assert.equal(figures.checkout.total, 590);
});

test('invoice matches checkout HSN GST and capped coupon totals for #1004', function () {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508' }
    ]
  };
  const figures = calculate(order);

  assert.equal(figures.invoice.subtotal, 2240);
  assert.equal(figures.invoice.discount, 150);
  assert.equal(figures.invoice.tax, 104.5);
  assert.equal(figures.invoice.cgst, 52.25);
  assert.equal(figures.invoice.sgst, 52.25);
  assert.equal(figures.invoice.total, 2194.5);
  assert.deepEqual(figures.invoice, {
    subtotal: figures.checkout.subtotal,
    discount: figures.checkout.discount,
    tax: figures.checkout.tax,
    cgst: figures.checkout.cgst,
    sgst: figures.checkout.sgst,
    total: figures.checkout.total,
    rows: figures.invoice.rows
  });
});
