import { gql } from "@apollo/client";
import Link from "next/link";
import { useState } from "react";
import style from "../styles/header.module.css";

const LOGO_URL =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/07/website_logo.png";

function normalizeHref(uri = "/") {
  if (!uri) {
    return "/";
  }

  try {
    const url = new URL(uri);
    return `${url.pathname}${url.search}${url.hash}` || "/";
  } catch {
    return uri;
  }
}

function normalizeMenuItems(menuItems) {
  if (Array.isArray(menuItems)) {
    return menuItems;
  }

  if (Array.isArray(menuItems?.nodes)) {
    return menuItems.nodes;
  }

  return [];
}

function getChildItems(item) {
  return normalizeMenuItems(item?.childItems);
}

function getParentKey(item) {
  if (item.parentId) {
    return item.parentId;
  }

  if (item.parentDatabaseId) {
    return String(item.parentDatabaseId);
  }

  return null;
}

function getItemKeys(item) {
  return [item.id, item.databaseId ? String(item.databaseId) : null].filter(
    Boolean,
  );
}

function normalizeMenuItem(item) {
  return {
    ...item,
    children: getChildItems(item).map(normalizeMenuItem),
  };
}

function buildMenuTree(menuItems) {
  const items = normalizeMenuItems(menuItems).map(normalizeMenuItem);
  const itemMap = new Map();
  const roots = [];

  items.forEach((item) => {
    const menuItem = { ...item, children: [...item.children] };

    getItemKeys(item).forEach((key) => {
      itemMap.set(key, menuItem);
    });
  });

  items.forEach((item) => {
    const menuItem = itemMap.get(item.id);
    const parentKey = getParentKey(item);

    if (parentKey && itemMap.has(parentKey)) {
      const parent = itemMap.get(parentKey);

      if (!parent.children.some((child) => child.id === menuItem.id)) {
        parent.children.push(menuItem);
      }
      return;
    }

    roots.push(menuItem);
  });

  return roots;
}

function Caret({ depth }) {
  return (
    <svg
      aria-hidden="true"
      className={`${style.caret} ${depth > 0 ? style.subCaret : ""}`}
      viewBox="0 0 320 512"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z" />
    </svg>
  );
}

function MenuList({ items, depth = 0 }) {
  return (
    <ul className={depth === 0 ? style.menu : style.subMenu}>
      {items.map((item) => {
        const hasChildren = item.children.length > 0;

        return (
          <li
            className={`${style.menuItem} ${hasChildren ? style.hasChildren : ""}`}
            key={item.id}
          >
            <Link
              className={depth === 0 ? style.menuLink : style.subMenuLink}
              href={normalizeHref(item.uri)}
            >
              <span>{item.label}</span>
              {hasChildren && <Caret depth={depth} />}
            </Link>
            {hasChildren && (
              <MenuList items={item.children} depth={depth + 1} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Header({ siteTitle, siteDescription, menuItems }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTree = buildMenuTree(menuItems);

  return (
    <>
      <header className={style.header}>
        <div className={style.logoBand}>
          <div className={style.logoContainer}>
            <Link
              href="/"
              className={style.brand}
              aria-label={siteTitle || "Home"}
            >
              <img
                className={style.logo}
                src={LOGO_URL}
                alt={siteTitle || ""}
              />
              <span className={style.brandText}>
                <span className={style.siteTitle}>{siteTitle}</span>
                {siteDescription && (
                  <span className={style.siteDescription}>
                    {siteDescription}
                  </span>
                )}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className={style.navBand}>
        <div className={style.navFrame}>
          <div className={style.navSpacer} aria-hidden="true" />
          <nav
            aria-label="Menu"
            className={`${style.nav} ${isMenuOpen ? style.navOpen : ""}`}
          >
            <MenuList items={menuTree} />
          </nav>
          <div className={style.navSpacer} aria-hidden="true" />
          <button
            aria-expanded={isMenuOpen}
            aria-label="Menu Toggle"
            className={style.menuToggle}
            onClick={() => setIsMenuOpen((open) => !open)}
            type="button"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </>
  );
}

Header.fragments = {
  entry: gql`
    fragment HeaderFragment on RootQuery {
      generalSettings {
        title
        description
      }
      primaryMenuItems: menuItems(where: { location: PRIMARY }, first: 100) {
        nodes {
          id
          databaseId
          uri
          path
          label
          parentId
          parentDatabaseId
          cssClasses
          childItems(first: 100) {
            nodes {
              id
              databaseId
              uri
              path
              label
              parentId
              parentDatabaseId
              cssClasses
              childItems(first: 100) {
                nodes {
                  id
                  databaseId
                  uri
                  path
                  label
                  parentId
                  parentDatabaseId
                  cssClasses
                }
              }
            }
          }
          menu {
            node {
              name
            }
          }
        }
      }
    }
  `,
};
