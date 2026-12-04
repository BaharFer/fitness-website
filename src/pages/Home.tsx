import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowDown, Check, ChevronLeft, ChevronRight, Dumbbell, Menu, Plus, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COACHES, FAQ_ITEMS, MEMBERSHIP_PLANS, NAV_LINKS, PROGRAMS, TESTIMONIALS } from '../constants/content';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { LanguageButton } from '../language';
import { useLanguage } from '../useLanguage';
import './home.css';

gsap.registerPlugin(ScrollTrigger);

const photo = (name: string) => `${import.meta.env.BASE_URL}liftform/${name}.webp`;

type Panel = { title: string; description?: string; account?: boolean };
const account = { title: 'Start training', account: true };

function Photo({ name, alt, hero = false }: { name: string; alt: string; hero?: boolean }) {
  return <img src={photo(name)} alt={alt} loading={hero ? 'eager' : 'lazy'} decoding={hero ? 'auto' : 'async'} fetchPriority={hero ? 'high' : undefined} />;
}

function SectionHeading({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useLanguage();
  return <div className="lift-heading"><p className="lift-label">{t(label)}</p><h2>{children}</h2></div>;
}

export default function Home() {
  const { language, t, number } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menu, setMenu] = useState(false);
  const [question, setQuestion] = useState<string | null>(FAQ_ITEMS[0].id);
  const [story, setStory] = useState(0);
  const scrollTo = useSmoothScroll();

  function jumpTo(id: string) {
    const section = document.getElementById(id);
    if (!section) return;
    section.focus({ preventScroll: true });
    scrollTo(section);
  }

  useLayoutEffect(() => {
    const media = gsap.matchMedia(root.current ?? undefined);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.lift-intro > *', { x: -24, duration: .9, stagger: .10 })
        .from('.lift-float', { y: 28, stagger: .12, duration: .9 }, .24);
      const sign = language === 'fa' ? -1 : 1;
      const curl = gsap.timeline({
        scrollTrigger: { trigger: root.current ?? undefined, start: 'top top', end: 'bottom bottom', scrub: .65 },
      });
      // Lift, rotate into the curl, then lower under control between sections.
      for (let rep = 0; rep < 4; rep += 1) {
        curl.to('.lift-weight', { y: -56, rotationZ: -34 * sign, rotationY: 28 * sign, ease: 'power2.out' })
          .to('.lift-weight', { y: 0, rotationZ: 12 * sign, rotationY: 0, ease: 'power2.inOut' });
      }

      const revealGroups = [
        { selector: '#programs .lift-heading', x: 20 },
        { selector: '.lift-method .lift-heading, .lift-steps > div', x: -20 },
        { selector: '#coaches .lift-heading', x: -20 },
        { selector: '#pricing .lift-heading, .lift-plans', x: 20 },
        { selector: '#testimonials .lift-heading, .lift-quote, .lift-story-controls', x: 20 },
        { selector: '#faq .lift-heading, .lift-faq > div:last-child', x: -20 },
        { selector: '.lift-final, .lift-footer', x: 20 },
      ];
      for (const { selector, ...offset } of revealGroups) {
        root.current?.querySelectorAll<HTMLElement>(selector).forEach((element) => {
          gsap.from(element, {
            ...offset, duration: .85, ease: 'power2.out',
            immediateRender: false,
            clearProps: 'transform',
            scrollTrigger: { trigger: element, start: 'top 92%', once: true },
          });
        });
      }

      gsap.to('.lift-method-progress', {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.lift-steps', start: 'top 83%', end: 'bottom 60%', scrub: .35 },
      });
    });

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add('lift-photo-entered');
          observer.unobserve(target);
        }
      }, { threshold: .12 });
      root.current?.querySelectorAll('.lift-program, .lift-coach').forEach((card) => observer.observe(card));
      return () => observer.disconnect();
    });

    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const hero = root.current?.querySelector<HTMLElement>('.lift-hero');
      const stage = hero?.querySelector<HTMLElement>('.lift-floats');
      if (!hero || !stage) return;
      const rotateY = gsap.quickTo(stage, 'rotationY', { duration: .45, ease: 'power3.out' });
      const rotateX = gsap.quickTo(stage, 'rotationX', { duration: .45, ease: 'power3.out' });
      const tilt = (event: PointerEvent) => {
        const bounds = hero.getBoundingClientRect();
        rotateY((event.clientX - bounds.left) / bounds.width * 22 - 11);
        rotateX(8 - (event.clientY - bounds.top) / bounds.height * 16);
      };
      const reset = () => { rotateX(0); rotateY(0); };
      hero.addEventListener('pointermove', tilt);
      hero.addEventListener('pointerleave', reset);
      return () => {
        hero.removeEventListener('pointermove', tilt);
        hero.removeEventListener('pointerleave', reset);
      };
    });
    return () => media.revert();
  }, [language]);

  function openPanel(next: Panel) {
    setPanel(next);
    dialog.current?.showModal();
  }

  function dismiss(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) setPanel(null);
  }

  const moveStory = (offset: number) => setStory((current) => (current + offset + TESTIMONIALS.length) % TESTIMONIALS.length);
  const testimonial = TESTIMONIALS[story];

  return (
    <div ref={root} className="lift-home">
      <a className="lift-skip" href="#lift-main" onClick={(event) => { event.preventDefault(); jumpTo('lift-main'); }}>{t('Skip to content')}</a>
      <header className="lift-header">
        <button className="lift-brand" onClick={() => jumpTo('lift-main')}><span><Activity size={21} /></span> {language === "fa" ? "لیفت‌فرم" : "LIFTFORM"}</button>
        <nav className="lift-desktop" aria-label={t('Primary')}>
          {NAV_LINKS.map(({ href, label }) => <button key={href} onClick={() => jumpTo(href.slice(1))}>{t(label)}</button>)}
        </nav>
        <div className="lift-header-actions">
          <LanguageButton />
          <button className="lift-btn lift-dark" onClick={() => openPanel(account)}>{t('Get started')}</button>
          <button className="lift-icon lift-menu" aria-label={t(menu ? 'Close menu' : 'Open menu')} aria-expanded={menu} aria-controls="lift-mobile" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
        <AnimatePresence initial={false}>
          {menu && <motion.nav id="lift-mobile" className="lift-mobile" aria-label={t('Mobile')} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduced ? 0 : .2 }}>
            {NAV_LINKS.map(({ href, label }) => <button key={href} onClick={() => { setMenu(false); jumpTo(href.slice(1)); }}>{t(label)}</button>)}
          </motion.nav>}
        </AnimatePresence>
      </header>

      <main id="lift-main" tabIndex={-1}>
        <section className="lift-hero" aria-labelledby="lift-title">
          <div className="lift-hero-image"><picture><source media="(max-width: 1000px)" srcSet={photo("hero-man-portrait")} /><Photo name="hero-man" alt={t("Athlete training with weights")} hero /></picture></div>
          <div className="lift-hero-shade" />
          <div className="lift-intro">
            <p className="lift-label">{t('Strength · Conditioning · Mobility')}</p>
            <h1 id="lift-title">{language === "fa" ? "آمادهٔ" : "Built to"}<br /><em>{language === "fa" ? "حرکت." : "move."}</em></h1>
            <p className="lift-lead">{t('Find a training plan that fits your goals and build a routine you can keep.')}</p>
            <div className="lift-actions">
              <button className="lift-btn lift-orange" onClick={() => openPanel(account)}>{t('Start training')}</button>
              <button className="lift-btn lift-glass" onClick={() => jumpTo('programs')}>{t('Explore programs')} <ArrowDown size={16} /></button>
            </div>
          </div>
          <div className="lift-floats">
            <div className="lift-float"><Dumbbell size={21} /><div><strong>{t('6 training paths')}</strong><small>{t('Find your focus')}</small></div></div>
            <div className="lift-float"><Activity size={21} /><div><strong>{number(25000)}+</strong><small>{t('Active members')}</small></div></div>
          </div>
        </section>

        <section className="lift-section" id="programs" tabIndex={-1}>
          <SectionHeading label="Training programs">{t('Train for your goal.')}</SectionHeading>
          <div className="lift-program-grid">
            {PROGRAMS.map((program, index) => <button className="lift-program" key={program.id}
              onClick={() => openPanel({ title: program.title, description: language === "fa" ? `${t(program.description)} این برنامه ${number(program.workoutCount)} جلسهٔ تمرینی دارد.` : `${program.description} Explore ${program.workoutCount} workouts in this program.` })}>
              <Photo name={`program-${index + 1}`} alt="" />
              <span className="lift-program-info"><small>{number(program.workoutCount)} {t("WORKOUTS")}</small><strong>{t(program.title)}</strong></span>
              <span className="lift-program-plus"><Plus size={22} /></span>
            </button>)}
          </div>
        </section>

        <section className="lift-method">
          <div className="lift-section lift-method-inner">
            <SectionHeading label="The method">{t('A plan you can')}<br />{t('build on.')}</SectionHeading>
            <div className="lift-steps">
              <span className="lift-method-progress" aria-hidden="true" />
              <div><h3>{t('Choose your focus')}</h3><p>{t('Start with the strength, endurance, or mobility goal that matters most to you.')}</p></div>
              <div><h3>{t('Build your routine')}</h3><p>{t('Follow a program designed around consistent, progressive training.')}</p></div>
              <div><h3>{t('Review your progress')}</h3><p>{t('Use your training history and coaching feedback to decide what to work on next.')}</p></div>
            </div>
          </div>
        </section>

        <section className="lift-section" id="coaches" tabIndex={-1}>
          <SectionHeading label="Coaching">{t('Meet the coaches.')}</SectionHeading>
          <div className="lift-coach-grid">
            {COACHES.map((coach, index) => <article key={coach.id} className="lift-coach">
              <div className="lift-coach-photo"><Photo name={`coach-${index + 1}`} alt="" /></div>
              <h3>{t(coach.name)}</h3><p>{t(coach.role)}</p>
              <button className="lift-text-button" onClick={() => openPanel({ title: coach.name, description: t(coach.bio) })}>{t('View profile')} <Plus size={16} /></button>
            </article>)}
          </div>
        </section>

        <section className="lift-pricing" id="pricing" tabIndex={-1}>
          <div className="lift-section">
            <SectionHeading label="Membership">{t('Find your plan.')}</SectionHeading>
            <div className="lift-plans">
              {MEMBERSHIP_PLANS.map((plan) => <article key={plan.id} className={plan.featured ? 'lift-plan lift-featured' : 'lift-plan'}>
                <h3>{t(plan.name)}</h3><p>{t(plan.description)}</p>
                <p className="lift-price"><strong>{number(plan.price)} {language === "fa" ? "دلار" : "USD"}</strong> / {t(plan.period)}</p>
                <ul>{plan.features.filter((feature) => feature.included).map((feature) => <li key={feature.label}><Check size={17} />{t(feature.label)}</li>)}</ul>
                <button className="lift-btn lift-dark" onClick={() => openPanel({ title: language === "fa" ? `انتخاب پلن ${t(plan.name)}` : `Choose ${plan.name}`, description: language === "fa" ? `${number(plan.price)} دلار در ${t(plan.period)}` : `$${plan.price} per ${plan.period}`, account: true })}>{language === "fa" ? `انتخاب پلن ${t(plan.name)}` : `Choose ${plan.name}`}</button>
              </article>)}
            </div>
          </div>
        </section>

        <section className="lift-section lift-stories" id="testimonials" tabIndex={-1}>
          <SectionHeading label="Member stories">{t('Progress, in their words.')}</SectionHeading>
          <div className="lift-quote" aria-live="polite">
            <AnimatePresence initial={false} mode="wait">
              <motion.blockquote key={testimonial.id} initial={{ x: 18 }} animate={{ x: 0 }} transition={{ duration: reduced ? 0 : .65, ease: "easeOut" }}>
                <p>“{t(testimonial.quote)}”</p><footer>{t(testimonial.name)} <span>· {t(testimonial.role)}</span></footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>
          <div className="lift-story-controls">
            <button className="lift-icon" aria-label={t('Previous story')} onClick={() => moveStory(-1)}><ChevronLeft /></button>
            <button className="lift-icon" aria-label={t('Next story')} onClick={() => moveStory(1)}><ChevronRight /></button>
          </div>
        </section>

        <section className="lift-section lift-faq" id="faq" tabIndex={-1}>
          <SectionHeading label="FAQ">{t('Good to know.')}</SectionHeading>
          <div>{FAQ_ITEMS.map(({ id, question: label, answer }) => <div key={id} className="lift-faq-item">
            <h3><button aria-expanded={question === id} aria-controls={id} onClick={() => setQuestion(question === id ? null : id)}>{t(label)}<Plus size={21} /></button></h3>
            <div id={id} className="lift-answer" data-open={question === id} aria-hidden={question !== id}><div><p>{t(answer)}</p></div></div>
          </div>)}</div>
        </section>

        <section className="lift-final">
          <h2>{t('Ready to train?')}</h2><button className="lift-btn lift-dark" onClick={() => openPanel(account)}>{t('Get started')}</button>
        </section>
      </main>

      <footer className="lift-footer">
        <span className="lift-brand"><span><Activity size={21} /></span> {language === "fa" ? "لیفت‌فرم" : "LIFTFORM"}</span>
        <nav aria-label={t('Footer')}>{NAV_LINKS.map(({ href, label }) => <button key={href} onClick={() => jumpTo(href.slice(1))}>{t(label)}</button>)}</nav>
        <p>© {new Intl.NumberFormat(language, { useGrouping: false }).format(new Date().getFullYear())} {language === "fa" ? "لیفت‌فرم" : "Liftform"}</p>
      </footer>

      <div className="lift-weight-track" aria-hidden="true">
        <div className="lift-weight"><span /><i /><span /></div>
      </div>

      <dialog ref={dialog} className="lift-dialog" data-lenis-prevent aria-labelledby="lift-dialog-title" onClick={dismiss} onCancel={(event) => { event.preventDefault(); setPanel(null); }}>
        <AnimatePresence onExitComplete={() => dialog.current?.close()}>
          {panel && <motion.div className="lift-dialog-content" initial={{ opacity: 0, y: 16, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: reduced ? 0 : .22 }}>
            <button className="lift-icon lift-close" aria-label={t('Close dialog')} autoFocus onClick={() => setPanel(null)}><X size={21} /></button>
            <h2 id="lift-dialog-title">{t(panel.title)}</h2>
            {panel.description && <p>{panel.description}</p>}
            {panel.account ? <div className="lift-actions">
              <Link className="lift-btn lift-dark" to="/register">{t('Create account')}</Link>
              <Link className="lift-btn lift-outline" to="/login">{t('Log in')}</Link>
            </div> : <button className="lift-btn lift-dark" onClick={() => setPanel(account)}>{t('Get started')}</button>}
          </motion.div>}
        </AnimatePresence>
      </dialog>
    </div>
  );
}
