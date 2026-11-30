'use strict';
// Basic access gate only. This value is visible in the public JavaScript.
// Change it here and republish to change the default password for all visitors.
const DEFAULT_PASSWORD = 'SriVel@123';
const I = selector => document.querySelector(selector);
const {calculate,money,phone,pdf} = InvoiceCore;
let generated = null;
let unlocked = false;
const dateToday = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const displayDate = value => value ? new Date(value+'T12:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '';
function nextNumber(){let n;try{n=Number(localStorage.getItem('sri-vel-invoice-sequence')||1);}catch{}return `SV-${dateToday().replaceAll('-','')}-${String(Number.isSafeInteger(n)&&n>0?n:Date.now()).padStart(4,'0')}`;}
function addItem(){
  if(document.querySelectorAll('.item').length>=100){I('#form-error').textContent='Maximum 100 items per invoice.';return;}
  I('#items').append(I('#item-template').content.cloneNode(true));
  updateItems();
}
function updateItems(){const rows=[...document.querySelectorAll('.item')];rows.forEach((row,i)=>{row.querySelector('legend').textContent=`Item ${i+1}`;row.querySelector('.remove').disabled=rows.length===1;row.querySelector('.remove').setAttribute('aria-label',`Remove item ${i+1}`);});}
function resetInvoice(){I('#invoice-form').reset();I('#items').replaceChildren();addItem();I('#number').value=nextNumber();I('#date').value=dateToday();generated=null;I('#invoice-preview').replaceChildren();I('#invoice-preview').hidden=true;I('#empty-preview').hidden=false;I('#actions').hidden=true;I('#preview-state').textContent='No invoice yet';I('#form-error').textContent='';I('#status').textContent='';}
I('#login-form').addEventListener('submit',e=>{e.preventDefault();if(I('#password').value!==DEFAULT_PASSWORD){I('#login-error').textContent='Incorrect password. Please try again.';return;}unlocked=true;I('#password').value='';I('#login-error').textContent='';I('#login').hidden=true;I('#workspace').hidden=false;I('#lock').hidden=false;I('#new-invoice').hidden=false;resetInvoice();I('#customer').focus();});
I('#lock').addEventListener('click',()=>{resetInvoice();unlocked=false;I('#workspace').hidden=true;I('#lock').hidden=true;I('#new-invoice').hidden=true;I('#login').hidden=false;I('#password').focus();});
I('#add-item').addEventListener('click',()=>{addItem();dirty();});
I('#items').addEventListener('click',e=>{const button=e.target.closest('.remove');if(button&&!button.disabled){button.closest('.item').remove();updateItems();dirty();}});
function dirty(){if(generated){I('#actions').hidden=true;I('#preview-state').textContent='Edited · generate again';I('#status').textContent='Generate again to include your latest changes.';generated=null;}}
I('#invoice-form').addEventListener('input',dirty);
I('#invoice-form').addEventListener('change',dirty);

// Draw the same paginated A4 pages used by the preview, printing and PDF export.
// Raster pages preserve customer names in scripts supported by the device fonts.
function renderInvoice(data){
  const pages=[];let canvas,ctx,y,page=0;
  const text=(value,x,top,size=12,color='#282d25',bold=false,align='left')=>{ctx.font=`${bold?'600':'400'} ${size}px "Segoe UI", Arial, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(value),x,top);};
  const lines=(value,width,size=12)=>{
    ctx.font=`400 ${size}px "Segoe UI", Arial, sans-serif`;
    const result=[];
    for(const paragraph of String(value).split('\n')){let line='';for(const char of paragraph){if(ctx.measureText(line+char).width>width&&line){result.push(line);line='';}line+=char;}result.push(line);}
    return result;
  };
  const paragraph=(value,x,top,width,size=12,leading=18,color='#505b49')=>{const wrapped=lines(value,width,size);wrapped.forEach((line,i)=>text(line,x,top+i*leading,size,color));return wrapped.length*leading;};
  const rule=top=>{ctx.strokeStyle='#dbe0d2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(50,top);ctx.lineTo(744,top);ctx.stroke();};
  function start(){
    page++;canvas=document.createElement('canvas');canvas.width=1588;canvas.height=2246;ctx=canvas.getContext('2d');if(!ctx)throw Error('Your browser could not create the invoice preview.');ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,794,1123);
    ctx.fillStyle='#48543f';ctx.fillRect(0,0,794,12);
    text('SRI VEL FURNITURES',50,61,25,'#48543f',true);text('INVOICE',744,61,26,'#48543f',true,'right');
    text('Opposite Dmart, Thirumuruganpoondi',50,86,11);text('Tirupur, Tamil Nadu · +91 96556 79261',50,103,11);
    text(data.number,744,86,12,'#282d25',true,'right');text(displayDate(data.date),744,104,11,'#505b49',false,'right');rule(124);
    text('Thank you for choosing Sri Vel Furnitures.',50,1065,11,'#48543f');text(`Page ${page}`,744,1065,10,'#7b8373',false,'right');
    text('Computer-generated invoice. Please keep a copy for your records.',50,1086,9,'#7b8373');
    y=153;
  }
  function finish(){pages.push({data:canvas.toDataURL('image/jpeg',0.95),width:canvas.width,height:canvas.height});}
  function space(height){if(y+height>1020){finish();start();}}
  function tableHead(){ctx.fillStyle='#edf0e7';ctx.fillRect(50,y-18,694,33);text('ITEM / DESCRIPTION',62,y+3,10,'#48543f',true);text('QTY',465,y+3,10,'#48543f',true,'right');text('UNIT PRICE',603,y+3,10,'#48543f',true,'right');text('AMOUNT',732,y+3,10,'#48543f',true,'right');y+=34;}
  start();text('BILL TO',50,y,10,'#7b8373',true);y+=23;
  y+=paragraph(data.customer,50,y,390,17,23,'#282d25');
  if(data.phone)y+=paragraph('Phone: '+data.phone,50,y,390,11,17);
  if(data.address)y+=paragraph(data.address.replace(/\s+/g,' '),50,y,390,11,17);
  y+=16;text('Payment: '+data.method,50,y,11);if(data.due)text('Due: '+displayDate(data.due),744,y,11,'#505b49',false,'right');y+=36;tableHead();
  data.lines.forEach((item,index)=>{
    const wrapped=lines(`${index+1}. ${item.name}`,328,12),height=Math.max(40,wrapped.length*18+17);
    if(y+height>1010){finish();start();tableHead();}
    wrapped.forEach((line,i)=>text(line,62,y+i*18));text(item.qty,465,y,12,'#282d25',false,'right');text(money(Math.round(item.rate*100)),603,y,11,'#282d25',false,'right');text(money(item.amount),732,y,11,'#282d25',true,'right');y+=height;rule(y-19);
  });
  space(235);y+=15;
  const totalRow=(label,value,strong=false)=>{text(label,440,y,strong?14:12,strong?'#48543f':'#505b49',strong);text(money(value),732,y,strong?15:12,strong?'#48543f':'#282d25',strong,'right');y+=28;};
  totalRow('Subtotal',data.subtotal);totalRow('Discount',-data.discount);totalRow(`Tax (${data.taxRate}%)`,data.tax);totalRow('Other charges',data.charges);totalRow('TOTAL',data.total,true);totalRow('Amount paid',data.paid);totalRow('BALANCE DUE',data.balance,true);
  if(data.notes){space(85);y+=20;rule(y);y+=25;text('NOTES / PAYMENT INSTRUCTIONS',50,y,10,'#7b8373',true);y+=23;for(const line of lines(data.notes,680,11)){space(20);text(line,50,y,11,'#505b49');y+=17;}}
  finish();return pages;
}
I('#invoice-form').addEventListener('submit',e=>{
  e.preventDefault();if(!unlocked)return;I('#form-error').textContent='';
  try{
    const customer=I('#customer').value.trim().replace(/\s+/g,' ');if(!customer)throw Error('Enter the customer’s name.');
    const items=[...document.querySelectorAll('.item')].map(row=>({name:row.querySelector('.item-name').value.trim(),qty:Number(row.querySelector('.item-qty').value),rate:Number(row.querySelector('.item-rate').value)}));
    const totals=calculate(items,...['discount','tax','charges','paid'].map(id=>Number(I('#'+id).value)));
    const number=I('#number').value.trim();if(!/^[A-Za-z0-9/_-]{1,35}$/.test(number))throw Error('Use letters, numbers, dashes, underscores or slashes for the invoice number.');
    if(I('#due').value&&I('#due').value<I('#date').value)throw Error('Due date cannot be before invoice date.');
    const data={...totals,number,customer,date:I('#date').value,due:I('#due').value,phone:phone(I('#phone').value),address:I('#address').value.trim(),method:I('#method').value,notes:I('#notes').value.trim()};
    const pages=renderInvoice(data),blob=pdf(pages);
    generated={data,blob,filename:`Invoice-${number.replace(/[^A-Za-z0-9_-]/g,'-')}.pdf`};
    I('#invoice-preview').replaceChildren(...pages.map((page,i)=>{const image=new Image();image.src=page.data;image.alt=`Invoice ${number}, page ${i+1} of ${pages.length}`;return image;}));
    I('#invoice-preview').hidden=false;I('#empty-preview').hidden=true;I('#actions').hidden=false;I('#preview-state').textContent=`${pages.length} page${pages.length===1?'':'s'} · Ready`;I('#status').textContent='Invoice generated. Review it before sharing.';
    try{if(number===nextNumber()){const n=Number(localStorage.getItem('sri-vel-invoice-sequence')||1);localStorage.setItem('sri-vel-invoice-sequence',String(n+1));}}catch{}
  }catch(error){I('#form-error').textContent=error.message;}
});
function download(){if(!generated)return;const url=URL.createObjectURL(generated.blob),link=document.createElement('a');link.href=url;link.download=generated.filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);I('#status').textContent='PDF downloaded. You can attach it as a document in WhatsApp.';}
I('#download').addEventListener('click',download);
I('#print').addEventListener('click',()=>{if(generated)window.print();});
I('#share').addEventListener('click',async()=>{
  if(!generated)return;
  const file=new File([generated.blob],generated.filename,{type:'application/pdf'});
  if(navigator.share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file],title:`Sri Vel Furnitures · ${generated.data.number}`});I('#status').textContent='Share menu opened. Choose WhatsApp to share the PDF.';}catch(error){if(error.name!=='AbortError'){download();I('#status').textContent='File sharing is unavailable. PDF downloaded; attach it in WhatsApp.';}}
  }else{download();I('#status').textContent='This browser cannot share PDF files directly. PDF downloaded; open the customer’s WhatsApp chat and attach it.';}
});
I('#whatsapp').addEventListener('click',()=>{
  if(!generated)return;const d=generated.data;
  const message=[`*SRI VEL FURNITURES*`,`*INVOICE ${d.number}*`,`Date: ${displayDate(d.date)}`,`Customer: ${d.customer}`,...(d.address?[d.address]:[]),'',...d.lines.map(item=>`${item.name}\n${item.qty} × ${money(Math.round(item.rate*100))} = ${money(item.amount)}`),'',`Subtotal: ${money(d.subtotal)}`,`Discount: ${money(d.discount)}`,`Tax (${d.taxRate}%): ${money(d.tax)}`,`Other charges: ${money(d.charges)}`,`*Total: ${money(d.total)}*`,`Paid (${d.method}): ${money(d.paid)}`,`*Balance due: ${money(d.balance)}*`,...(d.due?[`Due: ${displayDate(d.due)}`]:[]),...(d.notes?['',d.notes]:[]),'','Thank you for choosing Sri Vel Furnitures.','Opposite Dmart, Thirumuruganpoondi, Tirupur.','+91 96556 79261'].join('\n');
  // A long invoice belongs in the PDF; keep WhatsApp URLs within practical limits.
  const summary=`SRI VEL FURNITURES\nInvoice ${d.number}\nCustomer: ${d.customer}\nTotal: ${money(d.total)}\nPaid: ${money(d.paid)}\nBalance due: ${money(d.balance)}\nPlease find the detailed invoice in the attached PDF.`;
  const text=message.length>3500?summary:message;
  window.open(`https://wa.me/${d.phone}?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer');
  I('#status').textContent=message.length>3500?'WhatsApp opened with a summary. Download and attach the PDF for all line items.':'WhatsApp opened with the invoice text. Review and send it; attach the downloaded PDF if needed.';
});

I('#new-invoice').addEventListener('click',()=>{if(confirm('Start a new invoice? Download or share the current invoice first; this will clear the form.'))resetInvoice();});
