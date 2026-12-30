// The four tabs, with the text that the guide shows for each one.
export const tabs = [
  {
    name: 'index', href: '/', title: 'Today', icon: 'today',
    guide: 'Start here every day. The blue card shows the next topic. Study it, then press “Mark as done”. Your revision and daily practice are below it.',
  },
  {
    name: 'path', href: '/path', title: 'Study path', icon: 'path',
    guide: 'The full syllabus, from the first chapter to the last. Tap the circle of a topic when you finish it. The arrow shows what to study in it.',
  },
  {
    name: 'together', href: '/together', title: 'Together', icon: 'together',
    guide: 'Invite a friend with a 6-digit code. Blue circles are yours. Orange circles are your friend’s.',
  },
  {
    name: 'exam', href: '/exam', title: 'Exam', icon: 'exam',
    guide: 'The papers, marks and passing rules of your exam. Read them once before you make a study plan.',
  },
];

export const TAB_BAR_HEIGHT = 68; // without the space for the phone's own bar
