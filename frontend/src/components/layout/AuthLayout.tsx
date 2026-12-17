import { ArrowLeft, CalendarCheck2, ClipboardCheck, Sprout } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => (
  <div className="auth-layout">
    <section className="auth-visual">
      <div className="auth-brand auth-visual-light">
        <div className="brand-mark">
          <Sprout size={24} strokeWidth={2.2} />
        </div>
        <div>
          <div className="brand-name">Mavuno</div>
          <div className="brand-sub">Plant · Tend · Harvest</div>
        </div>
      </div>

      <div className="auth-hero">
        <h1>
          Plan every planting.
          <br />
          <em>Never miss a harvest.</em>
        </h1>
        <p>
          A calm, practical calendar for smallholder farmers. Keep your fields, tasks and harvests
          in one place — and know what matters next.
        </p>
        <div className="auth-benefits">
          <div className="auth-benefit">
            <span>
              <CalendarCheck2 size={17} />
            </span>
            See planting and harvest dates at a glance
          </div>
          <div className="auth-benefit">
            <span>
              <ClipboardCheck size={17} />
            </span>
            Track watering, weeding and pest-control tasks
          </div>
          <div className="auth-benefit">
            <span>
              <Sprout size={17} />
            </span>
            Grow with a crop library built for East Africa
          </div>
        </div>
      </div>

      <div className="auth-visual-footer">Mavuno · Planting &amp; Harvest Calendar</div>
    </section>

    <section className="auth-form-side">
      <div className="auth-card">
        <Link to="/" className="auth-home-link">
          <ArrowLeft size={15} />
          <span>Back to homepage</span>
        </Link>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </div>
    </section>
  </div>
);
