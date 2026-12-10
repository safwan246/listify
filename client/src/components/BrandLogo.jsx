import { Link } from 'react-router-dom';
import logoIcon from '../assets/listify-logo.svg';

export default function BrandLogo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 group focus:outline-none">
      <img
        src={logoIcon}
        alt="Listify logo"
        width={58}
        height={59}
        className="w-10 h-[41px] object-contain transition-transform group-hover:scale-105"
      />
      <span className="text-[28px] sm:text-[32px] font-bold tracking-tight text-black dark:text-white leading-none">
        Listify
      </span>
    </Link>
  );
}
