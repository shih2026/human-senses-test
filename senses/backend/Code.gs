const SPREADSHEET_ID = '1dc4k5uQmSZL16eTdpzxlPkz5I7UGfcXucTrNletv2DA';
function database(path, method, body) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('SUPABASE_SERVICE_ROLE_KEY');
  const url = props.getProperty('SUPABASE_URL');
  if (!key || !url) throw Error('configuration');
  const opts = {method:method, muteHttpExceptions:true, headers:{
    apikey:key, Authorization:'Bearer ' + key
  }};
  if (body !== undefined) {
    opts.contentType = 'application/json';
    opts.payload = JSON.stringify(body);
  }
  const res = UrlFetchApp.fetch(url.replace(/\/$/, '') + '/rest/v1/' + path, opts);
  if (res.getResponseCode() >= 300) {
    if (res.getContentText().includes('invalid_roster')) throw Error('班級與學號無法核對，請確認後再送出。');
    throw Error('database');
  }
  return res.getContentText() ? JSON.parse(res.getContentText()) : null;
}
function doPost(e) {
  let result;
  try {
    if (!e.postData || e.postData.contents.length > 32000) throw Error('作答資料格式不符。');
    const r = JSON.parse(e.postData.contents);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(r.submission_id) ||
        ! /^(70[1-9]|71[0-9]|72[01]|其他)$/.test(r.class_code) || !/^(0[1-9]|[12][0-9]|30)$/.test(r.seat) || ![r.student_name].every(v=>typeof v==='string' && v.trim() && v.length<=40) ||
        !r.answers || typeof r.answers!=='object' || Array.isArray(r.answers) ||
        !Array.isArray(r.touch_trials) || r.touch_trials.length>48 ||
        !r.touch_trials.every(t=>t && typeof t==='object' && !Array.isArray(t))) throw Error('作答資料格式不符。');
    const rows = database('rpc/receive_senses_v2','post',{
      p_id:r.submission_id,p_class:r.class_code.trim(),p_seat:r.seat,p_name:r.student_name.trim(),
      p_answers:r.answers
    });
    if (!rows || !rows.length) throw Error('這個收件編號已被使用。');
    let synced = rows[0].synced;
    if (!synced) {
      try {synced = syncBatch(r.submission_id);} catch (_) { /* retryPending runs independently */ }
    }
    result = {ok:true, receipt:r.submission_id, sheet_status:synced?'synced':'pending'};
  } catch (err) {
    const known = ['作答資料格式不符。','班級與學號無法核對，請確認後再送出。','這個收件編號已被使用。'];
    result = {ok:false,message:known.includes(err.message)?err.message:'目前無法確認收件，請稍後再試。'};
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
function retryPending() { syncBatch(null); }
function installRetryTrigger() {
  if (!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='retryPending')) {
    ScriptApp.newTrigger('retryPending').timeBased().everyMinutes(5).create();
  }
}
function plain(value) {
  let text = value === null || value === undefined ? '' : String(value);
  return /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
}
function matchingRows(sheet, id) {
  if (sheet.getLastRow()<2) return [];
  return sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true)
    .findAll().map(cell=>cell.getRow());
}
function syncBatch(id) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return false;
  try {
    const records = database('senses_submissions?synced_at=is.null&order=received_at&limit=10' +
      (id ? '&submission_id=eq.'+id : ''),'get');
    const book = SpreadsheetApp.openById(SPREADSHEET_ID);
    const summary = book.getSheetByName('繳交總覽');
    summary.getRange(1,6,1,2).setValues([['座號','姓名']]);
    const details = book.getSheetByName('兩點觸覺逐次紀錄');
    for(const r of records) {
      if (!matchingRows(summary,r.submission_id).length) {
        const row = [r.submission_id,Utilities.formatDate(new Date(r.received_at),'Asia/Taipei','yyyy-MM-dd HH:mm:ss'),
          plain(r.class_code),plain(r.student_code),JSON.stringify(r.answers),plain(r.seat),plain(r.student_name)];
        let range=summary.getRange(summary.getLastRow()+1,1,1,row.length);
        range.setNumberFormat('@').setValues([row]);
      }
      const done = new Set(matchingRows(details,r.submission_id).map(n=>Number(details.getRange(n,2).getValue())));
      const missing = [];
      r.touch_trials.forEach((t,i)=>{
        if(!done.has(i+1)) missing.push([r.submission_id,i+1,plain(t.site),plain(t.points),plain(t.gapMm),plain(t.response)]);
      });
      if(missing.length) details.getRange(details.getLastRow()+1,1,missing.length,6).setValues(missing);
      SpreadsheetApp.flush();
      database('senses_submissions?submission_id=eq.'+r.submission_id,'patch',{synced_at:new Date().toISOString()});
    }
    return true;
  } finally { lock.releaseLock(); }
}
