export const currentStudent = {
  id: 'u24049',
  name: 'Ananya Menon',
  firstName: 'Ananya',
  rollNumber: 'AM.EN.U4ELC24049',
  department: 'ELC',
  batchYear: 2024,
  graduationYear: 2028,
  semester: 4,
  headline: 'Embedded systems learner · happy to help with Python',
  bio: 'I am exploring embedded systems, signal processing, and practical electronics. Always up for swapping notes or building something useful.',
  skills: ['Python', 'Arduino', 'LTspice', 'Signals'],
  interests: ['Embedded systems', 'Core electronics', 'Hackathons'],
  email: 'ananya.menon@example.edu',
  profileVisible: true,
  directMessagePreference: 'connections',
  stats: { connections: 18, answers: 7, resources: 4 }
};

export const people = [
  {
    id: 'u22014', name: 'Arjun Nair', department: 'EEE', batchYear: 2022, graduationYear: 2026,
    headline: 'Power electronics · placement prep mentor', skills: ['MATLAB', 'Power electronics', 'PSIM'],
    availability: 'Available to help', response: 'Usually replies today', initials: 'AN', tone: 'amber', connectionStatus: 'none', answers: 34, resources: 12
  },
  {
    id: 'u22027', name: 'Farah Rahman', department: 'ELC', batchYear: 2022, graduationYear: 2026,
    headline: 'VLSI enthusiast · FPGA project mentor', skills: ['Verilog', 'FPGA', 'Digital design'],
    availability: 'Available to help', response: 'Replies this week', initials: 'FR', tone: 'violet', connectionStatus: 'none', answers: 41, resources: 9
  },
  {
    id: 'u23031', name: 'Nikhil Varma', department: 'ELC', batchYear: 2023, graduationYear: 2027,
    headline: 'Robotics team · embedded systems', skills: ['C++', 'STM32', 'ROS'],
    availability: 'Available to help', response: 'Usually replies today', initials: 'NV', tone: 'teal', connectionStatus: 'accepted', answers: 26, resources: 8
  },
  {
    id: 'u23046', name: 'Meera Iyer', department: 'EEE', batchYear: 2023, graduationYear: 2027,
    headline: 'Signals & systems · PYQ organiser', skills: ['Signals', 'MATLAB', 'Control systems'],
    availability: 'Open to queries', response: 'Replies this week', initials: 'MI', tone: 'coral', connectionStatus: 'pending', answers: 18, resources: 16
  },
  {
    id: 'u24018', name: 'Aaditya Prasad', department: 'EEE', batchYear: 2024, graduationYear: 2028,
    headline: 'Circuit analysis · maker', skills: ['LTspice', 'KiCad', 'C'],
    availability: 'Available to help', response: 'Usually replies today', initials: 'AP', tone: 'blue', connectionStatus: 'accepted', answers: 9, resources: 3
  },
  {
    id: 'u25009', name: 'Kavya Das', department: 'ELC', batchYear: 2025, graduationYear: 2029,
    headline: 'Learning Python and breadboarding', skills: ['Python', 'Arduino'],
    availability: 'Looking for guidance', response: 'New member', initials: 'KD', tone: 'rose', connectionStatus: 'none', answers: 2, resources: 1
  },
  {
    id: 'u26003', name: 'Yash Shah', department: 'EEE', batchYear: 2026, graduationYear: 2030,
    headline: 'First-year learner · curious about electronics', skills: ['C basics', 'Circuit theory'],
    availability: 'Looking for guidance', response: 'New member', initials: 'YS', tone: 'gold', connectionStatus: 'none', answers: 0, resources: 0
  },
  {
    id: 'u27001', name: 'Zoya Khan', department: 'ELC', batchYear: 2027, graduationYear: 2031,
    headline: 'Future builder · hello from the 2027 cohort', skills: ['Curiosity'],
    availability: 'Looking for guidance', response: 'New member', initials: 'ZK', tone: 'mint', connectionStatus: 'none', answers: 0, resources: 0
  }
];

export const doubts = [
  {
    id: 'd1', authorId: 'u25009', author: 'Kavya Das', authorMeta: 'ELC · Class of 2029', initials: 'KD', tone: 'rose',
    title: 'Why does the output of a common-emitter amplifier invert?',
    body: 'I understand that the collector voltage changes, but I cannot connect it to the 180° phase shift. Is there an intuitive way to see it?',
    tags: ['Analog electronics', 'Semester 3'], time: '18 min ago', votes: 12, answerCount: 4, accepted: false, bookmarked: false,
    answers: [
      { id: 'a1', author: 'Nikhil Varma', meta: 'ELC · Class of 2027', body: 'A small increase in base current increases collector current. That larger collector current causes a larger voltage drop across the collector resistor, so the collector/output voltage goes down. Input rises, output falls — that is the inversion.', votes: 8, accepted: true }
    ]
  },
  {
    id: 'd2', authorId: 'u23046', author: 'Meera Iyer', authorMeta: 'EEE · Class of 2027', initials: 'MI', tone: 'coral',
    title: 'Good way to approach Fourier-series PYQs?',
    body: 'I uploaded a small PYQ set today. Would love a recommended order for revision before internals.',
    tags: ['Signals', 'PYQ', 'Semester 4'], time: '2 h ago', votes: 18, answerCount: 7, accepted: true, bookmarked: true,
    answers: []
  },
  {
    id: 'd3', authorId: 'u24018', author: 'Aaditya Prasad', authorMeta: 'EEE · Class of 2028', initials: 'AP', tone: 'blue',
    title: 'Which simulator is easiest for a first LTspice lab?',
    body: 'Our group needs to plot a transient response. Looking for a clean setup guide or a beginner-friendly circuit file.',
    tags: ['LTspice', 'Lab', 'Semester 4'], time: 'Yesterday', votes: 9, answerCount: 3, accepted: false, bookmarked: false,
    answers: []
  }
];

export const resources = [
  {
    id: 'r1', title: 'Signals & Systems — 2022–23 PYQs', type: 'PYQ', subject: 'Signals & Systems', semester: 4,
    department: 'Both', batchYear: 2023, uploader: 'Meera Iyer', initials: 'MI', tone: 'coral',
    description: 'Categorised university questions with frequency notes. Uploaded with permission from the organiser.', downloads: 86, saves: 32, fileType: 'PDF', fileSize: '2.8 MB', time: 'Today'
  },
  {
    id: 'r2', title: 'LTspice starter circuits', type: 'Lab', subject: 'Analog Electronics', semester: 4,
    department: 'Both', batchYear: 2024, uploader: 'Aaditya Prasad', initials: 'AP', tone: 'blue',
    description: 'Simple CE amplifier, rectifier, and filter simulations with clear labels.', downloads: 42, saves: 28, fileType: 'ZIP', fileSize: '840 KB', time: '2 days ago'
  },
  {
    id: 'r3', title: 'Embedded C revision map', type: 'Notes', subject: 'Embedded Systems', semester: 5,
    department: 'ELC', batchYear: 2023, uploader: 'Nikhil Varma', initials: 'NV', tone: 'teal',
    description: 'A topic-by-topic checklist, GPIO examples, and recommended practice order.', downloads: 103, saves: 51, fileType: 'PDF', fileSize: '1.4 MB', time: 'Last week'
  },
  {
    id: 'r4', title: 'Control systems formula sheet', type: 'Notes', subject: 'Control Systems', semester: 5,
    department: 'EEE', batchYear: 2022, uploader: 'Arjun Nair', initials: 'AN', tone: 'amber',
    description: 'Quick revision sheet for transfer functions, Routh tables, and time-domain specs.', downloads: 74, saves: 37, fileType: 'PDF', fileSize: '612 KB', time: 'Last week'
  }
];

export const conversations = [
  {
    id: 'c1', personId: 'u23031', name: 'Nikhil Varma', meta: 'ELC · Class of 2027', initials: 'NV', tone: 'teal', online: true,
    preview: 'Send over the circuit diagram when you can.', lastSeen: '10:42', unread: 1,
    messages: [
      { id: 'm1', sender: 'them', body: 'Hey Ananya! I saw your question about the STM32 board.', time: '10:33' },
      { id: 'm2', sender: 'me', body: 'Hi Nikhil, yes — I am trying to choose between the Blue Pill and Nucleo for a small project.', time: '10:37' },
      { id: 'm3', sender: 'them', body: 'For a first project, the Nucleo is easier to debug. Send over the circuit diagram when you can.', time: '10:42' }
    ]
  },
  {
    id: 'c2', personId: 'u24018', name: 'Aaditya Prasad', meta: 'EEE · Class of 2028', initials: 'AP', tone: 'blue', online: false,
    preview: 'Thanks, that solved it!', lastSeen: 'Tue', unread: 0,
    messages: [
      { id: 'm4', sender: 'me', body: 'Here is the LTspice setup guide I mentioned.', time: 'Tue' },
      { id: 'm5', sender: 'them', body: 'Thanks, that solved it!', time: 'Tue' }
    ]
  }
];

export const activity = [
  { id: 'act1', type: 'answer', person: 'Nikhil Varma', text: 'answered Kavya’s doubt on common-emitter amplifiers', time: '18 min ago', tone: 'teal', initials: 'NV' },
  { id: 'act2', type: 'resource', person: 'Meera Iyer', text: 'shared Signals & Systems — 2022–23 PYQs', time: '2 h ago', tone: 'coral', initials: 'MI' },
  { id: 'act3', type: 'connection', person: 'Arjun Nair', text: 'is available to mentor on power electronics', time: 'Yesterday', tone: 'amber', initials: 'AN' }
];

export const topicOptions = ['All topics', 'Analog electronics', 'Signals', 'Embedded systems', 'Power electronics', 'LTspice', 'Career'];
export const resourceTypes = ['All types', 'PYQ', 'Notes', 'Lab', 'Textbook', 'Project'];
