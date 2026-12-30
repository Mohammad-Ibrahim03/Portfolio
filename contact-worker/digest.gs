// Private standalone Google Apps Script. Never deploy this as a web app.
function sendDigest() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const day = Utilities.formatDate(new Date(),'Asia/Amman','yyyy-MM-dd');
    if (p.getProperty('lastDay') === day) return;
    const url = p.getProperty('WORKER_URL') + '/digest?after=' + (p.getProperty('lastId') || '0');
    const rows = JSON.parse(UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+p.getProperty('READ_KEY')},followRedirects:false}).getContentText());
    if (!rows.length) return;
    const body = rows.map(row=>{
      const x=JSON.parse(row.body);
      return ['Inquiry #'+row.id,'Name: '+x.client,'Email (unverified): '+x.email,'Project: '+x.type,'Budget: '+x.budget,'Timeline: '+x.timeline,x.idea].join('\n');
    }).join('\n\n----------\n\n');
    MailApp.sendEmail(p.getProperty('RECIPIENT'),'Portfolio inquiries · '+day,body);
    p.setProperties({lastDay:day,lastId:String(rows[rows.length-1].id)});
  } finally {lock.releaseLock();}
}
