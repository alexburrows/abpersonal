import { useCallback, useEffect, useRef, useState } from "react";
import { primaryNavLinks, sectionIds } from "@/lib/nav-links";
import { scrollToSection } from "@/lib/smooth-scroll";
import { openContactDrawer } from "@/lib/booking";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faTimes } from "@fortawesome/free-solid-svg-icons";

export default function SiteHeader() {
  const [activeSection, setActiveSection] = useState("top");
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setIsOpen(false), []);

  const openContactModal = useCallback(() => {
    openContactDrawer();
    closeMenu();
  }, [closeMenu]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    href: string
  ) => {
    if (!document.getElementById(sectionId)) {
      closeMenu();
      return;
    }

    event.preventDefault();
    scrollToSection(sectionId);
    setActiveSection(sectionId);
    if (window.location.hash !== href) {
      history.replaceState(null, "", href);
    }
    closeMenu();
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const top = intersecting[0]?.target.id;
        if (top && sectionIds.includes(top)) {
          setActiveSection(top);
        }
      },
      {
        rootMargin: "-22% 0px -58% 0px",
        threshold: [0.08, 0.2, 0.35, 0.5],
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressTrackRef.current) {
        progressTrackRef.current.setAttribute(
          "aria-valuenow",
          String(Math.round(progress * 100))
        );
      }

      const scrolled = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <header className={isScrolled ? "site-header site-header--inverted" : "site-header"}>
      <div className="shell site-header__bar">
        <a href="/" className="site-logo font-heading" onClick={closeMenu}>
          Alex Burrows
        </a>

        <nav className="site-nav" aria-label="Primary">
          <ul className="site-nav__list">
            {primaryNavLinks.map((link) => {
              const isActive = activeSection === link.sectionId;
              const resolvedHref = `/${link.href}`;
              return (
                <li key={link.href}>
                  <a
                    href={resolvedHref}
                    onClick={(event) => handleNavClick(event, link.sectionId, link.href)}
                    className={
                      isActive
                        ? "site-nav__link site-nav__link--active"
                        : "site-nav__link"
                    }
                    aria-current={isActive ? "location" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="btn btn-primary site-header__cta link-arrow"
          onClick={openContactModal}
        >
          Book me
        </button>

        <button
          type="button"
          className="site-header__menu"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setIsOpen((open) => !open)}
        >
          <FontAwesomeIcon icon={isOpen ? faTimes : faBars} className="h-4 w-4" />
        </button>
      </div>

      {isOpen && (
        <nav
          id="mobile-navigation-drawer"
          className="site-header__drawer"
          aria-label="Mobile"
        >
          <ul className="site-header__drawer-list">
            {primaryNavLinks.map((link) => {
              const isActive = activeSection === link.sectionId;
              const resolvedHref = `/${link.href}`;
              return (
                <li key={link.href}>
                  <a
                    href={resolvedHref}
                    onClick={(event) => handleNavClick(event, link.sectionId, link.href)}
                    className={
                      isActive
                        ? "site-header__drawer-link site-header__drawer-link--active"
                        : "site-header__drawer-link"
                    }
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="btn btn-primary mt-4 w-full link-arrow"
            onClick={openContactModal}
          >
            Book me
          </button>
        </nav>
      )}

      <div
        ref={progressTrackRef}
        className="site-header__progress"
        role="progressbar"
        aria-label="Page progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <span ref={progressBarRef} />
      </div>
    </header>
  );
}
