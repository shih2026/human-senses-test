// 人體感覺實驗：由網頁 POST，直接寫入教師試算表。
const BOOK_ID = '1dc4k5uQmSZL16eTdpzxlPkz5I7UGfcXucTrNletv2DA';
const TAB = '人體感覺繳交';
const HEADERS = ['收件編號', '收件時間', '班級', '座號', '姓名', '完整實驗紀錄', '兩點觸覺紀錄'];

function receiptSheet() {
  const book = SpreadsheetApp.openById(BOOK_ID);
  const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
  if (!sheet.getLastRow()) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// 在編輯器手動執行一次，授權並建立分頁。
function setup() {
  receiptSheet();
}

function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = e && e.postData && e.postData.contents;
    if (!body || body.length > 40000) return reply({ok:false, message:'紀錄格式不符。'});
    const r = JSON.parse(body);
    if (!r || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(r.submission_id) ||
        !/^(70[1-9]|71[0-9]|72[01]|其他)$/.test(r.class_code) ||
        !/^(0[1-9]|[12][0-9]|30)$/.test(r.seat) ||
        typeof r.student_name !== 'string' || !r.student_name.trim() || r.student_name.length > 40 ||
        !r.answers || typeof r.answers !== 'object' || Array.isArray(r.answers) ||
        !Array.isArray(r.touch_trials)) return reply({ok:false, message:'請檢查班級、座號、姓名與作答資料。'});

    if (!lock.tryLock(15000)) return reply({ok:false, message:'目前多人繳交，請稍後再按一次。'});
    const sheet = receiptSheet();
    const last = sheet.getLastRow();
    const found = last > 1 && sheet.getRange(2, 1, last - 1, 1)
      .createTextFinder(r.submission_id).matchEntireCell(true).findNext();
    if (!found) {
      const name = r.student_name.trim();
      const row = [r.submission_id, Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss'),
        String(r.class_code), String(r.seat), /^[=+@-]/.test(name) ? "'" + name : name,
        JSON.stringify(r.answers), JSON.stringify(r.touch_trials)];
      sheet.getRange(last + 1, 1, 1, row.length).setNumberFormat('@').setValues([row]);
      SpreadsheetApp.flush();
    }
    return reply({ok:true, receipt:r.submission_id, sheet_status:'synced'});
  } catch (err) {
    return reply({ok:false, message:'無法確認試算表收件，請稍後再試。'});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
