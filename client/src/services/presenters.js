const palette = ['teal', 'violet', 'amber', 'coral', 'blue', 'rose', 'mint'];

const valueOf = (item, key) => item?.[key] ?? '';

export function initials(name = 'SeniorConnect') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function toneFor(value = '') {
  const total = String(value).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[total % palette.length];
}

export function displayTime(timestamp) {
  if (!timestamp) return 'Recently';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

export function personCard(person = {}) {
  const profile = person.profile || {};
  const relationship = person.relationship || 'none';
  const status = {
    accepted: 'accepted',
    pending_sent: 'pending',
    pending_received: 'incoming',
    blocked: 'blocked',
    none: 'none',
  }[relationship] || relationship;
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  return {
    id: person.id || person._id,
    name: person.name || 'Verified student',
    department: person.department || 'ELC',
    batchYear: Number(person.batchYear || new Date().getFullYear()),
    graduationYear: Number(person.batchYear || new Date().getFullYear()) + 4,
    headline: profile.bio || (skills.length ? `${skills.slice(0, 2).join(' · ')} learner` : 'Verified EEE + ELC student'),
    skills,
    availability: profile.availableToHelp === false ? 'Not available right now' : 'Available to help',
    response: 'Verified student',
    initials: initials(person.name),
    tone: toneFor(person.id || person.name),
    connectionStatus: status,
    connectionId: person.connectionId || null,
    answers: Number(person.answerCount || 0),
    resources: Number(person.resourceCount || 0),
  };
}

export function doubtCard(doubt = {}) {
  const author = doubt.author || {};
  return {
    id: doubt.id || doubt._id,
    authorId: author.id || author._id || doubt.author,
    author: author.name || 'Verified student',
    authorMeta: `${author.department || 'EEE + ELC'} · Class of ${Number(author.batchYear || new Date().getFullYear()) + 4}`,
    initials: initials(author.name),
    tone: toneFor(author.id || author._id || author.name),
    title: valueOf(doubt, 'title'),
    body: valueOf(doubt, 'body'),
    tags: Array.isArray(doubt.tags) ? doubt.tags : [],
    time: displayTime(doubt.createdAt),
    votes: Number(doubt.upvoteCount ?? doubt.upvotes?.length ?? 0),
    answerCount: Number(doubt.answerCount || 0),
    accepted: Boolean(doubt.acceptedAnswer),
    bookmarked: false,
    answers: [],
  };
}

export function resourceCard(resource = {}) {
  const uploader = resource.uploader || {};
  const file = resource.file || {};
  return {
    id: resource.id || resource._id,
    title: valueOf(resource, 'title'),
    description: valueOf(resource, 'description'),
    type: resource.type || 'Other',
    subject: resource.subject || 'General',
    semester: resource.semester || '—',
    department: resource.branchScope || 'Both',
    batchYear: resource.batchYear,
    uploader: uploader.name || 'Verified student',
    initials: initials(uploader.name),
    tone: toneFor(uploader.id || uploader._id || uploader.name),
    downloads: Number(resource.downloadCount || 0),
    saves: Number(resource.saveCount ?? resource.saves?.length ?? 0),
    fileType: file.filename ? file.filename.split('.').pop().toUpperCase() : resource.externalUrl ? 'LINK' : 'FILE',
    fileSize: file.size ? `${Math.max(1, Math.round(file.size / 1024))} KB` : '—',
    time: displayTime(resource.createdAt),
    externalUrl: resource.externalUrl || '',
    fileUrl: file.url || '',
  };
}

export function conversationCard(detail = {}, currentUserId = '') {
  const person = detail.conversation?.person || detail.person || {};
  const messages = (detail.messages || []).map((message) => ({
    id: message.id || message._id,
    sender: (message.sender?.id || message.sender?._id || message.sender) === currentUserId ? 'me' : 'them',
    body: message.body,
    time: displayTime(message.createdAt),
  }));
  const last = messages[messages.length - 1];
  return {
    id: detail.conversation?.id || detail.id || detail._id,
    personId: person.id || person._id,
    name: person.name || 'Verified student',
    meta: `${person.department || 'EEE + ELC'} · Class of ${Number(person.batchYear || new Date().getFullYear()) + 4}`,
    initials: initials(person.name),
    tone: toneFor(person.id || person._id || person.name),
    online: false,
    preview: detail.lastMessageText || last?.body || 'No messages yet',
    lastSeen: displayTime(detail.lastMessageAt || last?.createdAt),
    unread: 0,
    messages,
  };
}
