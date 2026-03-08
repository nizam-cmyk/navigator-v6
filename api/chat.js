function clean(s = '') {
  return String(s).trim();
}

function containsAny(text, keywords) {
  return keywords.some(k => text.includes(k));
}

function hasNumericCgpaPattern(text) {
  return /(cgpa|gpa)\s*(is|=|:)?\s*\d(\.\d+)?/.test(text) || /\b\d\.\d{1,2}\b/.test(text) && /(probation|dismiss|standing|cgpa|gpa)/.test(text);
}

function extractCredits(text='') {
  const m = text.match(/(\d{2,3})\s*(credit|credits)/i);
  return m ? Number(m[1]) : null;
}

function extractCgpa(text='') {
  const m = text.match(/(?:cgpa|gpa)\s*(?:is|=|:)?\s*(\d(?:\.\d+)?)/i) || text.match(/\b(\d\.\d{1,2})\b/);
  return m ? Number(m[1]) : null;
}

function routeIntent(message, fileName = '') {
  const msg = (message || '').toLowerCase();
  const file = (fileName || '').toLowerCase();
  const t = `${msg} ${file}`.toLowerCase();
  const hasFile = Boolean(fileName);

  const formKeywords = ['appeal', 'dismissal appeal', 'add-drop', 'add/drop', 'withdrawal', 'deferment', 'form', 'application', 'rof-', 'medical leave form', 'industrial training form'];
  const standingKeywords = ['probation', 'academic standing', 'good standing', 'dismissed', 'dismissal', 'will i be dismissed', 'am i on probation', 'below 2.00'];
  const graduationKeywords = ['can i graduate', 'graduation', 'graduate', 'eligible', 'eligibility', 'remaining credits', 'credit hours left', 'credits left', 'compulsory subject', 'fyp', 'industrial training completed'];
  const transcriptKeywords = ['transcript', 'statement of results', 'semester results', 'result slip', 'results slip', 'course list', 'semester by semester', 'grades', 'credit summary'];
  const programmeKeywords = ['entry requirement', 'admission', 'intake', 'programme', 'programmes offered', 'duration', 'pathway', 'study plan', 'programme structure', 'civil engineering', 'mechanical engineering', 'electrical engineering'];

  if (containsAny(t, formKeywords)) return 'form';
  if (containsAny(msg, standingKeywords) || hasNumericCgpaPattern(msg)) return 'standing';
  if (containsAny(msg, graduationKeywords)) return 'graduation';
  if (containsAny(msg, transcriptKeywords)) return 'transcript';
  if (hasFile && containsAny(file, ['transcript', 'result', 'results', 'statement', 'semester'])) return 'transcript';
  if (containsAny(msg, programmeKeywords)) return 'programme';

  return 'general';
}

function generalReply(message, fileName) {
  let out = `Issue Summary:\n- NAVIGATOR received a general academic enquiry.`;
  out += `\n\nExplanation:\n- V6 improves the quality of each response mode so the assistant feels more like a FEST academic helpdesk.`;
  out += `\n\nRecommended Action / Answer:\n1. Ask about programme structure, entry requirements, or duration.\n2. Ask about probation, dismissal, appeals, or graduation eligibility.\n3. Upload a transcript or form only when you want file-based checking in a later version.`;
  if (fileName) out += `\n\nFile Detected:\n- ${fileName}`;
  if (message) out += `\n\nMessage Received:\n- ${message}`;
  out += `\n\nImportant Notes:\n- This is still a smarter demo. It is not yet connected to the live FEST handbook knowledge base.`;
  return out;
}

function transcriptReply(message, fileName) {
  return `Transcript Extract:\n• File: ${fileName || 'No file name detected'}\n• Mode: Transcript / Results Slip\n• Status: Transcript-style query detected\n\nAcademic Standing:\n• Rule basis: In the live version, NAVIGATOR will read CGPA and academic standing rules from the FEST Academic Handbook.\n• Student standing: Not computed fully in this demo unless the transcript parser and handbook logic are connected.\n\nGraduation Eligibility:\n\nHandbook Requirement:\nTotal credit hours, compulsory components, and minimum CGPA must be checked against the relevant programme structure.\n\nTranscript Evidence:\n${message ? message : 'Transcript uploaded or transcript-related query detected.'}\n\nEvaluation:\n• Credit requirement status: Not yet computed in demo mode\n• CGPA requirement status: Not yet computed in demo mode\n• Mandatory component status: Not yet computed in demo mode\n\nVerdict:\nCannot confirm fully\n\nRemaining Requirement:\n• In the live version, NAVIGATOR will compare completed credits and compulsory subjects against the programme structure.\n\nRecommended Next Step:\n1. Upload the actual transcript file.\n2. State the programme name and intake.\n3. Ask separately if you want a graduation checklist or standing check.\n\nImportant Notes:\n- V6 keeps transcript responses structured and clearer, but this is still a demo layer.`;
}

function formReply(message, fileName) {
  return `Form Identified:\n${fileName || 'Academic form / appeal document detected'}\n\nPurpose:\n- NAVIGATOR classified this as a form or application-related case, not a graduation or transcript check.\n\nFields to Complete (Checklist):\n- Student name / ID\n- Programme / semester details\n- Reason or justification for the request or appeal\n- Signature and date\n- Any approval fields shown on the form\n\nAttachments Required:\n- Supporting evidence stated in the form\n- Results slip, medical document, appeal letter, or explanation if relevant\n\nSubmission Steps:\n1. Read the exact form title carefully.\n2. Complete every compulsory field clearly and consistently.\n3. Attach all supporting documents before submission.\n4. Submit to the faculty or registry point stated on the form.\n5. Keep a copy of the completed form for your reference.\n\nDeadline / Time Limit:\n- Check the form itself or the handbook rule for the relevant process.\n\nNotes / Common Mistakes:\n- Do not leave signature sections blank.\n- Do not submit without supporting evidence if the appeal depends on documentary proof.\n- Always make sure the stated reason matches the attachment provided.\n\nRecommended Next Step:\n- If you want, ask NAVIGATOR to give you a clean checklist of what to fill in before you submit.\n\nMessage Received:\n- ${message || 'No extra message provided.'}`;
}

function standingReply(message) {
  const cgpa = extractCgpa(message || '');
  let assessment = '- This demo recognises your query as an academic standing / probation / dismissal case.';
  let likely = '- Final standing must follow the FEST Academic Handbook.';
  if (cgpa !== null) {
    if (cgpa < 2.0) {
      likely = `- Based on the value provided (CGPA ${cgpa.toFixed(2)}), you may be academically at risk and could fall into probation-related review, subject to the official FEST rules.`;
    } else {
      likely = `- Based on the value provided (CGPA ${cgpa.toFixed(2)}), you may still be in acceptable standing, subject to the official FEST rules.`;
    }
  }
  return `Issue Summary:\n- This is an academic standing / probation / dismissal query.\n\nAssessment:\n${assessment}\n${likely}\n\nRecommended Action / Answer:\n1. Check whether your CGPA is below the minimum good-standing threshold used by FEST.\n2. Review whether this is your first low result or a repeated academic risk situation.\n3. If you are concerned about dismissal or appeal, ask that as a separate follow-up.\n\nPractical Next Steps:\n- Keep a copy of your latest results.\n- Check the academic standing section of the handbook.\n- Contact your academic advisor or faculty office if the new result has just been released.\n\nImportant Notes:\n- This is a smarter demo and does not yet compute the official standing directly from the handbook.\n- The final probation or dismissal result must follow the FEST Academic Handbook.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function graduationReply(message) {
  const credits = extractCredits(message || '');
  const creditLine = credits !== null
    ? `- Credits stated by user: ${credits}`
    : '- Credits stated by user: Not clearly provided';
  return `Issue Summary:\n- This is a graduation eligibility / credit requirement query.\n\nGraduation Checklist (Demo):\n${creditLine}\n- Programme-specific total credit requirement: To be confirmed from the FEST handbook in the live version\n- Compulsory components: To be confirmed (e.g. FYP / Industrial Training if applicable)\n- Minimum CGPA requirement: To be confirmed from the academic regulations\n\nRecommended Action / Answer:\n1. Provide programme name and intake year.\n2. Upload a transcript or paste completed subjects with credits and grades.\n3. Ask for a graduation checklist if you want a structured step-by-step review.\n\nLikely Interpretation:\n- Having a stated credit total alone is not enough to confirm graduation. NAVIGATOR will eventually also need compulsory components and CGPA status.\n\nImportant Notes:\n- V6 keeps graduation checks separate from standing and transcript routing.\n- Final eligibility must be verified against the official FEST programme structure and regulations.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function programmeReply(message) {
  let programmeNote = '- Ask the exact programme name for the most targeted answer.';
  const m = (message || '').match(/civil engineering|mechanical engineering|electrical engineering/i);
  if (m) programmeNote = `- Programme detected from message: ${m[0]}.`;
  return `Issue Summary:\n- This is a programme information / entry requirement / duration query.\n\nWhat NAVIGATOR can provide in this mode:\n- Entry requirements\n- Programme duration\n- Total credit hours\n- Programme structure or study pathway\n\nRecommended Action / Answer:\n1. State the exact programme name.\n2. Ask whether you want entry requirements, duration, or structure.\n3. In the live version, NAVIGATOR will retrieve the relevant FEST handbook section.\n\nTargeting Note:\n${programmeNote}\n\nImportant Notes:\n- This is still a smarter demo layer and not yet the final handbook-connected brain.\n- In the live version, the answer will become programme-specific rather than general.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ reply: 'NAVIGATOR V6 backend is live. Send a POST request to /api/chat.', mode: 'general' });
  }

  const contentType = req.headers['content-type'] || '';
  let message = '';
  let fileName = '';

  try {
    if (contentType.includes('application/json')) {
      const body = req.body || {};
      message = clean(body.message || '');
      fileName = clean(body.fileName || '');
    } else if (req.body && typeof req.body === 'object') {
      message = clean(req.body.message || '');
      fileName = clean(req.body.fileName || '');
    }
  } catch {}

  const intent = routeIntent(message, fileName);
  let reply;

  switch (intent) {
    case 'transcript':
      reply = transcriptReply(message, fileName);
      break;
    case 'form':
      reply = formReply(message, fileName);
      break;
    case 'standing':
      reply = standingReply(message);
      break;
    case 'graduation':
      reply = graduationReply(message);
      break;
    case 'programme':
      reply = programmeReply(message);
      break;
    default:
      reply = generalReply(message, fileName);
  }

  return res.status(200).json({ reply, mode: intent });
}
