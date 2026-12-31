// Personal Google Apps Script. Configure EMAIL_TOKEN and RECIPIENT in Script Properties.
// Deploy as web app, execute as yourself, access Anyone. Only the secret-authenticated
// request can send a message, and only to the fixed recipient set by the owner.
function doPost(e) {
  const out = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
  try {
    const p = PropertiesService.getScriptProperties(), token = p.getProperty('EMAIL_TOKEN'), to = p.getProperty('RECIPIENT');
    const raw = e.postData.contents;
    if (!token || token.length < 32 || !to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || raw.length > 100000) return out({ok:false});
    const x = JSON.parse(raw);
    if (typeof x.token !== 'string' || x.token.length !== token.length) return out({ok:false});
    let diff=0; for(let i=0;i<token.length;i++) diff|=token.charCodeAt(i)^x.token.charCodeAt(i);
    if(diff || typeof x.recipient!=='string' || x.recipient.trim().toLowerCase()!==to.trim().toLowerCase())return out({ok:false});
    if(x.action==='verify')return out({ok:true});
    if(!/^((?:daily|weekly)-\d{4}-\d{2}-\d{2}|test-[\w-]{36})$/.test(x.id) || typeof x.subject !== 'string' || x.subject.length>120 || /[\r\n]/.test(x.subject) || typeof x.body !== 'string' || x.body.length>50000) return out({ok:false});
    const lock=LockService.getScriptLock(); if(!lock.tryLock(10000))return out({ok:false});
    try {
      const kind=x.id.startsWith('weekly-')?'LAST_WEEKLY':'LAST_DAILY',last=p.getProperty(kind),lastTest=Number(p.getProperty('LAST_TEST')||0);
      if(!x.id.startsWith('test-') && last===x.id)return out({ok:true,duplicate:true});
      if(x.id.startsWith('test-') && Date.now()-lastTest<60000)return out({ok:false});
      if(MailApp.getRemainingDailyQuota()<1)return out({ok:false});
      MailApp.sendEmail({to,subject:x.subject,body:x.body,name:'MindDrop'});
      if(!x.id.startsWith('test-'))p.setProperty(kind,x.id);else p.setProperty('LAST_TEST',String(Date.now()));
      return out({ok:true});
    } finally {lock.releaseLock();}
  } catch (_) {return out({ok:false});}
}
// Run once from the editor to grant send-only MailApp access, no message is sent.
function authorizeMail(){MailApp.getRemainingDailyQuota();}
