import { useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import { Toast } from './components/UI';
import { useAuth } from './context/AuthContext';
import { activity, conversations as demoConversations, doubts as demoDoubts, people as demoPeople, resources as demoResources } from './data';
import { api } from './services/api';
import { conversationCard, doubtCard, personCard, resourceCard } from './services/presenters';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import CommunityPage from './pages/CommunityPage';
import DoubtsPage from './pages/DoubtsPage';
import ResourcesPage from './pages/ResourcesPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage from './pages/ProfilePage';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function AppContent() {
  const { student } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [people, setPeople] = useState(() => clone(demoPeople));
  const [doubts, setDoubts] = useState(() => clone(demoDoubts));
  const [resources, setResources] = useState(() => clone(demoResources));
  const [conversations, setConversations] = useState(() => clone(demoConversations));
  const [savedResources, setSavedResources] = useState(['r1']);
  const [toast, setToast] = useState(null);
  const [askRequested, setAskRequested] = useState(false);
  const [openMessagePersonId, setOpenMessagePersonId] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(window.__seniorConnectToast);
    window.__seniorConnectToast = window.setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    if (!student || localStorage.getItem('seniorconnect_token') === 'demo-session') return undefined;
    let cancelled = false;
    const loadLiveData = async () => {
      try {
        const [directoryResponse, doubtsResponse, resourcesResponse, messagesResponse] = await Promise.all([
          api.users.directory(),
          api.doubts.list(),
          api.resources.list(),
          api.messages.list(),
        ]);
        if (cancelled) return;
        const groups = directoryResponse.groups || {};
        setPeople([...groups.seniors || [], ...groups.peers || [], ...groups.juniors || []].map(personCard));
        setDoubts((doubtsResponse.doubts || []).map(doubtCard));
        setResources((resourcesResponse.resources || []).map(resourceCard));
        const details = await Promise.all(
          (messagesResponse.conversations || []).map((conversation) => api.messages.thread(conversation.person.id).catch(() => null)),
        );
        if (!cancelled) setConversations(details.filter(Boolean).map((detail) => conversationCard(detail, student.id)));
      } catch {
        if (!cancelled) notify('Live data is unavailable, so you are seeing the interactive preview.', 'info');
      }
    };
    loadLiveData();
    return () => { cancelled = true; };
  }, [student]);

  const requestConnection = async (person) => {
    const previousStatus = person.connectionStatus;
    setPeople((items) => items.map((item) => item.id === person.id ? { ...item, connectionStatus: 'pending' } : item));
    notify(`Connection request sent to ${person.name.split(' ')[0]}.`, 'success');
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try {
        const response = await api.connections.request(person.id);
        setPeople((items) => items.map((item) => item.id === person.id ? { ...item, connectionStatus: 'pending', connectionId: response.connection?.id || item.connectionId } : item));
      } catch (error) {
        setPeople((items) => items.map((item) => item.id === person.id ? { ...item, connectionStatus: previousStatus } : item));
        notify(error.message || 'The request could not be sent.', 'error');
      }
    }
  };

  const respondToConnection = async (person, action) => {
    if (!person.connectionId) return;
    if (localStorage.getItem('seniorconnect_token') === 'demo-session') {
      setPeople((items) => items.map((item) => item.id === person.id ? { ...item, connectionStatus: action === 'accept' ? 'accepted' : 'none' } : item));
      notify(action === 'accept' ? `You can now message ${person.name.split(' ')[0]}.` : 'Connection request declined.', 'info');
      return;
    }
    try {
      await api.connections.respond(person.connectionId, action);
      const nextStatus = action === 'accept' ? 'accepted' : action === 'block' ? 'blocked' : 'none';
      setPeople((items) => items.map((item) => item.id === person.id ? { ...item, connectionStatus: nextStatus } : item));
      if (action === 'accept') {
        const detail = await api.messages.thread(person.id);
        const conversation = conversationCard(detail, student.id);
        setConversations((items) => items.some((item) => item.id === conversation.id) ? items : [conversation, ...items]);
      }
      notify(action === 'accept' ? `You can now message ${person.name.split(' ')[0]}.` : action === 'block' ? 'Student blocked.' : 'Connection request declined.', 'success');
    } catch (error) {
      notify(error.message || 'Unable to update that request.', 'error');
    }
  };

  const openMessage = (person) => {
    if (person.connectionStatus !== 'accepted') {
      notify(`You can message ${person.name.split(' ')[0]} once they accept your request.`, 'info');
      return;
    }
    setOpenMessagePersonId(person.id);
    setActivePage('messages');
  };

  const askDoubt = () => { setAskRequested(true); setActivePage('doubts'); };
  const createDoubt = async (payload) => {
    const localId = `d-${Date.now()}`;
    const newDoubt = { id: localId, authorId: student.id, author: student.name, authorMeta: `${student.department} · Class of ${student.graduationYear}`, initials: student.name.split(' ').map((part) => part[0]).join('').slice(0, 2), tone: 'teal', time: 'Just now', votes: 0, answerCount: 0, accepted: false, bookmarked: false, answers: [], ...payload };
    setDoubts((items) => [newDoubt, ...items]);
    notify('Your doubt is live for verified EEE + ELC students.', 'success');
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try {
        const response = await api.doubts.create({ title: payload.title, body: payload.body, tags: payload.tags, course: payload.topic, branchScope: 'Both' });
        setDoubts((items) => items.map((item) => item.id === localId ? doubtCard(response.doubt) : item));
      } catch (error) {
        notify(error.message || 'Your doubt could not be posted.', 'error');
      }
    }
  };
  const voteDoubt = async (id) => {
    const existing = doubts.find((item) => item.id === id);
    setDoubts((items) => items.map((item) => item.id === id ? { ...item, votes: item.votes + 1 } : item));
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try {
        const response = await api.doubts.vote(id);
        setDoubts((items) => items.map((item) => item.id === id ? { ...item, votes: response.upvoteCount } : item));
      } catch (error) {
        setDoubts((items) => items.map((item) => item.id === id ? { ...item, votes: existing?.votes ?? item.votes } : item));
        notify(error.message || 'Unable to vote on that doubt.', 'error');
      }
    }
  };
  const bookmarkDoubt = (id) => setDoubts((items) => items.map((item) => item.id === id ? { ...item, bookmarked: !item.bookmarked } : item));
  const answerDoubt = async (id, body) => {
    setDoubts((items) => items.map((item) => item.id === id ? { ...item, answerCount: item.answerCount + 1, answers: [...(item.answers || []), { id: `a-${Date.now()}`, author: student.name, meta: `${student.department} · Class of ${student.graduationYear}`, body, votes: 0, accepted: false }] } : item));
    notify('Answer posted — thank you for helping the community.', 'success');
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try { await api.doubts.answer(id, body); } catch (error) { notify(error.message || 'Your answer could not be posted.', 'error'); }
    }
  };
  const uploadResource = async (form) => {
    const localId = `r-${Date.now()}`;
    const item = { id: localId, title: form.title, description: form.description || 'A shared resource from a verified student.', type: form.type, subject: form.subject, semester: Number(form.semester), department: form.department, batchYear: student.batchYear, uploader: student.name, initials: student.name.split(' ').map((part) => part[0]).join('').slice(0, 2), tone: 'teal', downloads: 0, saves: 0, fileType: 'PENDING', fileSize: '—', time: 'Just now' };
    setResources((items) => [item, ...items]);
    notify('Resource submitted for moderation. It will appear after review.', 'success');
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try {
        const body = new FormData();
        ['title', 'description', 'type', 'subject', 'semester', 'externalUrl'].forEach((key) => form[key] && body.append(key, form[key]));
        body.append('branchScope', form.department);
        body.append('batchYear', String(student.batchYear));
        if (form.file) body.append('file', form.file);
        const response = await api.resources.upload(body);
        setResources((items) => items.map((resource) => resource.id === localId ? resourceCard(response.resource) : resource));
      } catch (error) {
        notify(error.message || 'Your resource could not be uploaded.', 'error');
      }
    }
  };
  const downloadResource = (resource) => {
    const link = resource.externalUrl || resource.fileUrl;
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
    else notify(`${resource.title} is ready after moderation is complete.`, 'info');
  };
  const saveResource = async (id) => {
    const wasSaved = savedResources.includes(id);
    setSavedResources((items) => wasSaved ? items.filter((item) => item !== id) : [...items, id]);
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try { await api.resources.save(id); } catch (error) { setSavedResources((items) => wasSaved ? [...items, id] : items.filter((item) => item !== id)); notify(error.message || 'Unable to save that resource.', 'error'); }
    }
  };
  const sendMessage = async (conversation, body) => {
    setConversations((items) => items.map((item) => item.id === conversation.id ? { ...item, preview: body, lastSeen: 'Now', messages: [...item.messages, { id: `m-${Date.now()}`, sender: 'me', body, time: 'Now' }] } : item));
    if (localStorage.getItem('seniorconnect_token') !== 'demo-session') {
      try { await api.messages.send(conversation.personId, body); } catch (error) { notify(error.message || 'Your message could not be sent.', 'error'); }
    }
  };

  if (!student) return <AuthPage onToast={notify} />;
  const shared = { people, doubts, resources, onPageChange: setActivePage, onAskDoubt: askDoubt, onRequest: requestConnection, onRespond: respondToConnection, onMessage: openMessage };
  let page;
  if (activePage === 'community') page = <CommunityPage people={people} onRequest={requestConnection} onRespond={respondToConnection} onMessage={openMessage} />;
  else if (activePage === 'doubts') page = <DoubtsPage doubts={doubts} onCreate={createDoubt} onVote={voteDoubt} onBookmark={bookmarkDoubt} onAnswer={answerDoubt} askOpen={askRequested} onAskHandled={() => setAskRequested(false)} />;
  else if (activePage === 'resources') page = <ResourcesPage resources={resources} savedResources={savedResources} onUpload={uploadResource} onDownload={downloadResource} onSave={saveResource} />;
  else if (activePage === 'messages') page = <MessagesPage conversations={conversations} people={people} openPersonId={openMessagePersonId} onOpenHandled={() => setOpenMessagePersonId(null)} onSend={sendMessage} onFindPeople={() => setActivePage('community')} />;
  else if (activePage === 'profile') page = <ProfilePage people={people} resources={resources} doubts={doubts} />;
  else page = <DashboardPage {...shared} />;
  return <><AppShell activePage={activePage} onPageChange={setActivePage} onNotify={notify}>{page}</AppShell><Toast toast={toast} onDismiss={() => setToast(null)} /></>;
}

export default function App() {
  return <AppContent />;
}
