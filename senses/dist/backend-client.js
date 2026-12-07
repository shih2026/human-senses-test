// Set the deployed Apps Script /exec URL in this file when enabling collection.
const sensesSubmissionUrl = '';
window.submitSenses = async function submitSenses(record) {
  if (!sensesSubmissionUrl) throw new Error('老師尚未啟用雲端收件，請先保留這份紀錄。');
  const response = await fetch(sensesSubmissionUrl, {
    method: 'POST', body: JSON.stringify(record),
    headers: {'Content-Type':'text/plain;charset=UTF-8'},
    credentials:'omit', redirect:'follow', signal:AbortSignal.timeout(35000)
  });
  if (!response.ok) throw new Error('目前無法確認收件，請稍後再試。');
  const result = await response.json();
  if (!result.ok || result.receipt !== record.submission_id) {
    throw new Error(result.message || '目前無法確認收件，請稍後再試。');
  }
  return {receipt:result.receipt, sheet_status:result.sheet_status};
};
