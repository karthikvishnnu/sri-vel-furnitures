/* Money is calculated in integer paise; no customer data is persisted. */
(() => {
  'use strict';
  const paise = value => Math.round(Number(value) * 100);
  function calculate(items, discount, taxRate, charges, paid) {
    if (!items.length || items.length > 100) throw Error('Add between 1 and 100 items.');
    const lines = items.map(item => {
      if (!item.name.trim() || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 9999 || !Number.isFinite(item.rate) || item.rate < 0 || item.rate > 99999999) throw Error('Check each item’s description, quantity and price.');
      return {...item, amount: paise(item.rate) * item.qty};
    });
    if (![discount,taxRate,charges,paid].every(Number.isFinite) || [discount,taxRate,charges,paid].some(n=>n<0) || taxRate>100) throw Error('Amounts must be valid non-negative numbers; tax cannot exceed 100%.');
    const subtotal=lines.reduce((sum,item)=>sum+item.amount,0), reduction=paise(discount);
    if(reduction>subtotal) throw Error('Discount cannot exceed the items subtotal.');
    const tax=Math.round((subtotal-reduction)*taxRate/100), total=subtotal-reduction+tax+paise(charges), received=paise(paid);
    if(!Number.isSafeInteger(total) || !Number.isSafeInteger(subtotal)) throw Error('Invoice amount is too large. Split it into smaller invoices.');
    if(received>total) throw Error('Amount paid cannot exceed the invoice total.');
    return {lines,subtotal,discount:reduction,tax,taxRate,charges:paise(charges),total,paid:received,balance:total-received};
  }
  const money=value=>'INR '+(value/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
  function phone(value) {
    const raw=value.trim(); if(!raw) return '';
    const digits=raw.replace(/[ ()+-]/g,'');
    if(!/^\d{10,15}$/.test(digits)) throw Error('Enter a valid customer WhatsApp number (10–15 digits).');
    return digits.length===10&&!raw.startsWith('+')?'91'+digits:digits;
  }
  function pdf(images) {
    const chunks=[],offsets=[0];let length=0;
    const add=value=>{const bytes=typeof value==='string'?new TextEncoder().encode(value):value;chunks.push(bytes);length+=bytes.length;};
    const object=(id,body)=>{offsets[id]=length;add(`${id} 0 obj\n${body}\nendobj\n`);};
    add('%PDF-1.4\n');object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    object(2,`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
    images.forEach((image,i)=>{
      const page=3+i*3,img=page+1,content=page+2;
      object(page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i} ${img} 0 R >> >> /Contents ${content} 0 R >>`);
      const bytes=Uint8Array.from(atob(image.data.split(',')[1]),c=>c.charCodeAt(0));
      offsets[img]=length;add(`${img} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);add(bytes);add('\nendstream\nendobj\n');
      const stream=`q 595.28 0 0 841.89 0 0 cm /Im${i} Do Q\n`;
      object(content,`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    });
    const xref=length;add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    offsets.slice(1).forEach(offset=>add(String(offset).padStart(10,'0')+' 00000 n \n'));
    add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(chunks,{type:'application/pdf'});
  }
  globalThis.InvoiceCore={calculate,money,phone,pdf};
})();
