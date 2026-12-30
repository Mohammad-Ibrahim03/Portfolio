function setup(){
  readPage(0);
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='sendDigest'))
    ScriptApp.newTrigger('sendDigest').timeBased().atHour(9).everyDays(1).inTimezone('Asia/Amman').create();
}
function readPage(id){
  const p=PropertiesService.getScriptProperties();
  const url='https://portfolio-inquiries.mi-portfolio-03.workers.dev/digest?after='+id;
  const rows=JSON.parse(UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+p.getProperty('DIGEST_KEY')},followRedirects:false,muteHttpExceptions:true}).getContentText());
  if(!Array.isArray(rows)) throw Error('Digest unavailable');
  return rows;
}
// Private standalone Google Apps Script. Never deploy this as a web app.
function sendDigest() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const day = Utilities.formatDate(new Date(),'Asia/Amman','yyyy-MM-dd');
    if (p.getProperty('lastDay') === day) return;
    let id=Number(p.getProperty('lastId')||0);
    const rows=[];
    do{
      const page=readPage(id);
      rows.push(...page);
      if(page.length<40 || rows.length>=2000) break;
      id=page[page.length-1].id;
    }while(true);
    if (!rows.length) return;
    const body = rows.map(row=>{
      const x=JSON.parse(row.body);
      return ['Inquiry #'+row.id,'Name: '+x.client,'Email (unverified): '+x.email,'Project: '+x.type,'Budget: '+x.budget,'Timeline: '+x.timeline,x.idea].join('\n');
    }).join('\n\n----------\n\n');
    const msg={to:p.getProperty('RECIPIENT'),subject:'Portfolio inquiries · '+day,body};
    if(body.length>40000){
      msg.body=rows.length+' inquiries attached.';
      msg.attachments=[Utilities.newBlob(body,'text/plain','inquiries.txt')];
    }
    MailApp.sendEmail(msg);
    p.setProperties({lastDay:day,lastId:String(rows[rows.length-1].id)});
  } finally {lock.releaseLock();}
}
