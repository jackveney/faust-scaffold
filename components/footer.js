import { gql, useQuery } from "@apollo/client";
import styles from "../styles/footer.module.css";

export const FOOTER_CONTENT_QUERY = gql`
  query GetFooterContent {
    allFooter(first: 20) {
      nodes {
        id
        databaseId
        title
        content
      }
    }
    footerCards(
      first: 20
      where: { orderby: [{ field: MENU_ORDER, order: ASC }] }
    ) {
      nodes {
        id
        title
        uri
        content
        footerCards {
          order
          url
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
      }
    }
  }
`;

const LOGO_URL =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/07/website_logo.png";

const socialLinks = [
  {
    href: "https://www.facebook.com/wpcwooster",
    label: "Facebook",
    path: "M504 256C504 119 393 8 256 8S8 119 8 256c0 123.78 90.69 226.38 209.25 245V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.28c-30.8 0-40.41 19.12-40.41 38.73V256h68.78l-11 71.69h-57.78V501C413.31 482.38 504 379.78 504 256z",
    viewBox: "0 0 512 512",
  },
  {
    href: "https://www.instagram.com/wpc_wooster",
    label: "Instagram",
    path: "M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z",
    viewBox: "0 0 448 512",
  },
  {
    href: "https://www.youtube.com/user/westminsterwooster",
    label: "Youtube",
    path: "M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z",
    viewBox: "0 0 576 512",
  },
];

function isExternalUrl(url = "") {
  return /^https?:\/\//i.test(url);
}

function getCardOrder(card) {
  const order = Number(card.footerCards?.order);
  return Number.isFinite(order) ? order : Number.MAX_SAFE_INTEGER;
}

function getFooterTextOrder(footerText) {
  const title = footerText.title?.toLowerCase() || "";

  if (title.includes("left")) {
    return 1;
  }

  if (title.includes("right")) {
    return 2;
  }

  return footerText.databaseId || Number.MAX_SAFE_INTEGER;
}

export default function Footer() {
  const { data } = useQuery(Footer.query);
  const footerTextBlocks = [...(data?.allFooter?.nodes || [])].sort((a, b) => {
    const orderDifference = getFooterTextOrder(a) - getFooterTextOrder(b);

    if (orderDifference !== 0) {
      return orderDifference;
    }

    return (a.title || "").localeCompare(b.title || "");
  });
  const footerCards = [...(data?.footerCards?.nodes || [])].sort((a, b) => {
    const orderDifference = getCardOrder(a) - getCardOrder(b);

    if (orderDifference !== 0) {
      return orderDifference;
    }

    return (a.title || "").localeCompare(b.title || "");
  });

  return (
    <footer className={styles.footer}>
      <section className={styles.cardBand} aria-label="Footer links">
        <div className={styles.cardGrid}>
          {footerCards.map((card) => {
            const image = card.featuredImage?.node;
            const href = card.footerCards?.url || card.uri || "#";

            return (
              <div className={styles.cardColumn} key={card.id}>
                <a
                  className={styles.imageLink}
                  href={href}
                  rel={isExternalUrl(href) ? "noopener noreferrer" : undefined}
                  target={isExternalUrl(href) ? "_blank" : undefined}
                >
                  {image?.sourceUrl ? (
                    <img
                      src={image.sourceUrl}
                      alt={image.altText || card.title}
                      loading="lazy"
                    />
                  ) : (
                    <span className={styles.cardTitle}>{card.title}</span>
                  )}
                </a>
                {card.content && (
                  <div
                    className={styles.giveNote}
                    dangerouslySetInnerHTML={{ __html: card.content }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.infoBand}>
        <div className={styles.infoGrid}>
          {footerTextBlocks.map((footerText, index) => {
            const isLeftColumn = getFooterTextOrder(footerText) === 1;

            return (
              <div className={styles.infoColumn} key={footerText.id}>
                {footerText.content ? (
                  <div
                    className={styles.contactContent}
                    dangerouslySetInnerHTML={{ __html: footerText.content }}
                  />
                ) : (
                  <h3>{footerText.title}</h3>
                )}

                {(isLeftColumn ||
                  (!index && footerTextBlocks.length === 1)) && (
                  <>
                    <h3>Find Us On</h3>
                    <div className={styles.socialLinks} role="list">
                      {socialLinks.map((link) => (
                        <a
                          aria-label={link.label}
                          className={styles.socialLink}
                          href={link.href}
                          key={link.label}
                          rel="noopener noreferrer"
                          role="listitem"
                          target="_blank"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox={link.viewBox}
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path d={link.path} />
                          </svg>
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.copyrightBand}>
        <a className={styles.footerLogo} href="/">
          <img src={LOGO_URL} alt="Westminster Presbyterian Church" />
        </a>
        <div className={styles.copyrightText}>
          <p>
            Copyright &copy; 2024-{new Date().getFullYear()} Westminster
            Presbyterian Church. All rights reserved.
          </p>
          <p>
            <a href="https://westminsterpresbyterianwooster.org/wp-login.php">
              Admin Login
            </a>
          </p>
        </div>
      </section>
    </footer>
  );
}

Footer.query = FOOTER_CONTENT_QUERY;
