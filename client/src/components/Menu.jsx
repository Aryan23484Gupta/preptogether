import { NavLink } from 'react-router';

const items = [
  { to: '/', label: 'Today', end: true, icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4" className="solid" /></> },
  { to: '/path', label: 'Study path', icon: <><circle cx="6" cy="5.5" r="2.5" className="solid" /><circle cx="6" cy="12" r="2.5" /><circle cx="6" cy="18.5" r="2.5" /><path d="M12 5.5h8M12 12h8M12 18.5h8" /></> },
  { to: '/together', label: 'Together', icon: <><circle cx="8.5" cy="12" r="6" /><circle cx="15.5" cy="12" r="6" /></> },
  { to: '/exam', label: 'Exam', icon: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M9 9h6M9 13h6M9 17h3" /></> },
];

// At the bottom on a phone, in the top bar on a laptop.
export function Menu() {
  return (
    <nav className="menu" aria-label="Main menu">
      {items.map(({ to, label, end, icon }) => (
        <NavLink key={to} to={to} end={end} className="menu__item">
          <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
