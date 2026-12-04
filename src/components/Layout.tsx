import React from "react";
import { Link, NavLink } from "react-router-dom";
import logoSvg from "../assets/marketTools.svg";
import styles from "../App.module.scss";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.navLink} ${styles.activeLink}` : styles.navLink;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo}>
            <img src={logoSvg} alt="MarketTools" className={styles.logoImg} />
          </Link>

          <nav className={styles.nav}>
            <NavLink to="/" end className={getLinkClass}>
              Главная
            </NavLink>
            <NavLink to="/etiketki" className={getLinkClass}>
              Генератор этикеток
            </NavLink>
            <NavLink to="/unit-economika" className={getLinkClass}>
              Юнит-экономика
            </NavLink>
            <NavLink to="/obem-logistika" className={getLinkClass}>
              Объём и логистика
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} MarketTools — Бесплатные инструменты для
        селлеров WB и Ozon
      </footer>
    </div>
  );
};
