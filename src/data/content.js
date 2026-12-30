export const profile = {
  name: 'Abdul Hamid Sayyed',
  role: 'Full Stack Developer',
  city: 'Pune, India',
  email: 'sabdulhamid322@gmail.com',
  github: 'https://github.com/currentlyintellectual',
  linkedin: 'https://www.linkedin.com/in/sayyed-abdulhamid-21126a380/',
  instagram: '', // add your link when your account is back
}

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'wall', label: 'Wall' },
  { id: 'contact', label: 'Contact' },
]

export const projects = [
  {
    id: 'taskflow',
    no: '01',
    title: 'TaskFlow',
    kind: 'PRODUCT / WORKSPACE PLATFORM',
    status: 'IN DEVELOPMENT',
    tagline: 'A workspace for work that moves.',
    summary:
      'A workspace collaboration and productivity platform. Teams organise people, Spaces, Projects and Tasks in one place, with access that follows how work is actually shared.',
    stack: ['React', 'JavaScript', 'Firebase Auth', 'Firestore', 'Security Rules', 'Client-side services'],
    features: [
      'Workspaces and a workspace overview',
      'Spaces, including restricted Spaces',
      'Projects with independent Project membership',
      'Tasks, My Tasks and Task checklists',
      'Comments and activity history',
      'Time tracking',
      'Members, invitations and member management',
      'Role-based permissions',
      'Recent Tasks dashboard',
      'Project and Task access control',
    ],
    decisions: [
      ['Two routes to a Project', 'A Workspace Member can reach a Project through an active Space assignment or an independent, direct Project assignment.'],
      ['Restricted Spaces do not block', 'Project access is not blocked just because the member is not assigned to the restricted parent Space.'],
      ['Owner keeps authority', 'The Workspace Owner retains management authority over Projects. Ordinary Task deletion is Owner only.'],
      ['Archive, never delete', 'Workspace deletion is handled by archiving rather than permanent deletion.'],
      ['Focused task model', 'Lists and Subtasks were removed. Task checklists remain supported.'],
      ['Free-plan friendly', 'The app stays usable on the Firebase Spark plan with no Cloud Functions or paid-plan dependencies.'],
    ],
  },
  {
    id: 'employee',
    no: '02',
    title: 'Employee Management System',
    short: 'Employee\nManagement',
    kind: 'FULL-STACK APPLICATION',
    status: 'IN PROGRESS',
    tagline: 'Role-aware operations for people teams.',
    summary:
      'The system I am building at Verraxis Technology: a React frontend integrated with Django REST APIs, where Admin, HR and Employee users each get an interface shaped by their permissions.',
    stack: ['React', 'JavaScript', 'Django REST APIs', 'Firebase Hosting'],
    features: [
      'Admin, HR and Employee roles',
      'Dashboard',
      'Employee management',
      'Attendance',
      'Leave requests',
      'Departments and designations',
      'Activity logs',
      'Role-aware interfaces',
    ],
  },
  {
    id: 'voice',
    no: '03',
    title: 'Real-Time AI Voice Assistant',
    short: 'Real-Time\nVoice Assistant',
    kind: 'REAL-TIME AI SYSTEM',
    status: 'COMPLETED · 2025',
    tagline: 'A conversation between signal and action.',
    summary:
      'A real-time conversational assistant built with Python and LiveKit. Speech is recognised as it streams, reasoned over by a language model, turned into a function call, and spoken back.',
    stack: ['Python', 'LiveKit', 'ASR', 'LLM', 'TTS'],
    features: [
      'Streaming speech recognition',
      'Language model processing',
      'Text-to-speech response',
      'Intent-driven function calls',
      'Weather, room temperature and HVAC control actions',
      'Asynchronous event orchestration for low latency',
    ],
  },
  {
    id: 'grocery',
    no: '04',
    title: 'Grocery Shopping E-Commerce',
    short: 'Grocery\nE-Commerce',
    kind: 'E-COMMERCE APPLICATION',
    status: 'COMPLETED · 2025–26',
    tagline: 'A simpler way to shop essentials.',
    summary:
      'A full-stack shopping application: Python REST APIs, a React interface and MySQL for persistent data, covering the full path from catalogue to order.',
    stack: ['React', 'Python REST APIs', 'MySQL'],
    features: ['Product catalogue', 'Authentication', 'Cart', 'Orders', 'CRUD workflows'],
  },
]

export const skillGroups = [
  { title: 'FRONTEND', items: ['React.js', 'JavaScript', 'HTML / CSS'] },
  { title: 'BACKEND & API', items: ['Python', 'Django REST', 'Java', 'C / C++', 'REST APIs'] },
  { title: 'DATA & CLOUD', items: ['Firebase', 'Firestore', 'MySQL'] },
  { title: 'FOUNDATIONS', items: ['Git / GitHub', 'OOP', 'MVC / MVVM'] },
]

export const skillRows = [
  ['JavaScript', 'React.js', 'Python', 'Django REST', 'Java', 'C / C++', 'HTML / CSS'],
  ['Firebase', 'Firestore', 'MySQL', 'REST APIs', 'Git / GitHub', 'OOP', 'MVC / MVVM'],
]

export const experience = {
  company: 'Verraxis Technology',
  role: 'Full Stack Developer',
  period: 'AUGUST 2026 — PRESENT',
  points: [
    'React and JavaScript frontend development',
    'Employee Management System',
    'Django REST API integration',
    'Responsive UI development',
    'Backend support',
    'Git / GitHub workflows',
    'Firebase Hosting deployment',
  ],
}

export const education = [
  ['B.Tech, Computer Engineering', 'Savitribai Phule Pune University · 2025'],
  ['Python for Everybody', 'Coursera'],
  ['Data Science with Python · Introduction to C++', 'SkillUp'],
]

// Terminal copy
export const terminalText = {
  whoami: 'Abdul Hamid Sayyed — Full Stack Developer · Pune, India.',
  about:
    'I enjoy building useful digital products, thoughtful interfaces and reliable systems. My work spans React interfaces, REST API integration and backend collaboration.',
  skills: 'JavaScript · React.js · Python · Django REST · Java · C / C++ · HTML / CSS · Firebase · Firestore · MySQL · REST APIs · Git / GitHub · OOP · MVC / MVVM',
  projects: '01 TaskFlow · 02 Employee Management System · 03 Real-Time AI Voice Assistant · 04 Grocery Shopping E-Commerce',
  taskflow:
    'TaskFlow — a workspace platform with Spaces, Projects, Tasks, memberships and role-aware access. React + Firebase (Auth, Firestore, Security Rules), built for the free Spark plan.',
  experience: 'Full Stack Developer at Verraxis Technology · August 2026 — Present.',
  contact: 'sabdulhamid322@gmail.com · linkedin.com/in/sayyed-abdulhamid-21126a380 · github.com/currentlyintellectual',
}
