function installBackup(){
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='retryPending'))
    ScriptApp.newTrigger('retryPending').timeBased().everyMinutes(15).create();
  retryPending();
}
function retryPending(){ deliver_(true); }
function sendDigest(){ retryPending(); }
function doPost(e){
  const data=e.postData.contents;
  if(data.length>160) return ContentService.createTextOutput('invalid');
  const [stamp,mac]=data.split('.');
  const key=PropertiesService.getScriptProperties().getProperty('DIGEST_KEY');
  if(!key || !/^\d{13}$/.test(stamp) || Math.abs(Date.now()-Number(stamp))>120000) return ContentService.createTextOutput('invalid');
  const expected=Utilities.computeHmacSha256Signature('notify:'+stamp,key).map(v=>(v&255).toString(16).padStart(2,'0')).join('');
  if(expected!==mac) return ContentService.createTextOutput('invalid');
  deliver_(false);
  return ContentService.createTextOutput('ok');
}
function readPage(id){
  const p=PropertiesService.getScriptProperties();
  const url='https://portfolio-inquiries.mi-portfolio-03.workers.dev/digest?after='+id;
  const rows=JSON.parse(UrlFetchApp.fetch(url,{headers:{Authorization:'Bearer '+p.getProperty('DIGEST_KEY')},followRedirects:false,muteHttpExceptions:true}).getContentText());
  if(!Array.isArray(rows)) throw Error('Digest unavailable');
  return rows;
}
function deliver_(backup) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const day = Utilities.formatDate(new Date(),'Asia/Amman','yyyy-MM-dd');
    const quota=MailApp.getRemainingDailyQuota();
    if(quota<1) return;
    const backlog=p.getProperty('backlog')==='yes';
    if(quota<=5 && (!backup || p.getProperty('lastBatch')===day)){
      p.setProperty('backlog','yes');
      return;
    }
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
    if(quota>5 && !backlog && rows.length<=quota-5 && rows.length<=10){
      for(const row of rows){
        const x=JSON.parse(row.body);
        MailApp.sendEmail(msg.to,'Portfolio inquiry #'+row.id,['Name: '+x.client,'Email (unverified): '+x.email,'Project: '+x.type,'Budget: '+x.budget,'Timeline: '+x.timeline,x.idea].join('\n'));
        p.setProperty('lastId',String(row.id));
      }
      return;
    }
    MailApp.sendEmail(msg);
    p.setProperties({backlog:"no",lastBatch:day,lastId:String(rows[rows.length-1].id)});
  } finally {lock.releaseLock();}
}
