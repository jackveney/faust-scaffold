import { gql, useMutation, useQuery } from "@apollo/client";
import { getApolloAuthClient, useAuth, useLogout } from "@faustwp/core";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "../../styles/admin-footer.module.css";

const FOOTER_EDITOR_QUERY = gql`
  query FooterEditorData {
    viewer {
      name
      capabilities
    }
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
        databaseId
        title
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

const UPDATE_FOOTER = gql`
  mutation UpdateFooter($input: UpdateFooterInput!) {
    updateFooter(input: $input) {
      footer {
        id
        title
        content
      }
    }
  }
`;

const UPDATE_FOOTER_CARD = gql`
  mutation UpdateFooterCard($input: UpdateFooterCardInput!) {
    updateFooterCard(input: $input) {
      footerCard {
        id
        title
        content
        footerCards {
          order
          url
        }
      }
    }
  }
`;

const UPDATE_FOOTER_CARD_FIELDS = gql`
  mutation UpdateFooterCardFields($input: UpdateFooterCardFieldsInput!) {
    updateFooterCardFields(input: $input) {
      footerCard {
        id
        footerCards {
          order
          url
        }
      }
    }
  }
`;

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

function getCardOrder(card) {
  const order = Number(card.footerCards?.order);
  return Number.isFinite(order) ? order : Number.MAX_SAFE_INTEGER;
}

function sortFooterTextBlocks(blocks) {
  return [...blocks].sort((a, b) => {
    const orderDifference = getFooterTextOrder(a) - getFooterTextOrder(b);

    if (orderDifference !== 0) {
      return orderDifference;
    }

    return (a.title || "").localeCompare(b.title || "");
  });
}

function sortFooterCards(cards) {
  return [...cards].sort((a, b) => {
    const orderDifference = getCardOrder(a) - getCardOrder(b);

    if (orderDifference !== 0) {
      return orderDifference;
    }

    return (a.title || "").localeCompare(b.title || "");
  });
}

function toEditableItems(items) {
  return items.map((item) => ({
    content: item.content || "",
    id: item.id,
    order: item.footerCards?.order ?? "",
    title: item.title || "",
    url: item.footerCards?.url || "",
  }));
}

function canEditFooter(viewer) {
  const capabilities = viewer?.capabilities || [];

  return (
    capabilities.includes("edit_posts") ||
    capabilities.includes("edit_pages") ||
    capabilities.includes("edit_theme_options")
  );
}

function FooterEditorForm() {
  const authClient = useMemo(() => getApolloAuthClient(), []);
  const { logout } = useLogout();
  const { data, error, loading, refetch } = useQuery(FOOTER_EDITOR_QUERY, {
    client: authClient,
    fetchPolicy: "network-only",
  });
  const [updateFooter] = useMutation(UPDATE_FOOTER, { client: authClient });
  const [updateFooterCard] = useMutation(UPDATE_FOOTER_CARD, {
    client: authClient,
  });
  const [updateFooterCardFields] = useMutation(UPDATE_FOOTER_CARD_FIELDS, {
    client: authClient,
  });
  const [footerTextBlocks, setFooterTextBlocks] = useState([]);
  const [footerCards, setFooterCards] = useState([]);
  const [saveStatus, setSaveStatus] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!data) {
      return;
    }

    setFooterTextBlocks(
      toEditableItems(sortFooterTextBlocks(data.allFooter?.nodes || [])),
    );
    setFooterCards(
      toEditableItems(sortFooterCards(data.footerCards?.nodes || [])),
    );
  }, [data]);

  if (loading && !data) {
    return <p className={styles.notice}>Loading footer editor...</p>;
  }

  if (error) {
    return (
      <p className={styles.error}>
        Unable to load footer editor: {error.message}
      </p>
    );
  }

  if (!canEditFooter(data?.viewer)) {
    return (
      <div className={styles.panel}>
        <h1>Footer Editor</h1>
        <p>
          You are signed in, but this account does not have permission to edit
          footer content.
        </p>
        <button
          className={styles.secondaryButton}
          onClick={() => logout("/")}
          type="button"
        >
          Logout
        </button>
      </div>
    );
  }

  function updateTextBlock(id, field, value) {
    setFooterTextBlocks((items) =>
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  }

  function updateCard(id, field, value) {
    setFooterCards((items) =>
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");
    setSaveStatus("Saving...");

    try {
      await Promise.all([
        ...footerTextBlocks.map((item) =>
          updateFooter({
            variables: {
              input: {
                content: item.content,
                id: item.id,
                ignoreEditLock: true,
                title: item.title,
              },
            },
          }),
        ),
        ...footerCards.map((item) =>
          updateFooterCard({
            variables: {
              input: {
                content: item.content,
                id: item.id,
                ignoreEditLock: true,
                title: item.title,
              },
            },
          }),
        ),
        ...footerCards.map((item) =>
          updateFooterCardFields({
            variables: {
              input: {
                id: item.id,
                order: item.order === "" ? null : Number(item.order),
                url: item.url,
              },
            },
          }),
        ),
      ]);

      await refetch();
      setSaveStatus("Saved footer changes.");
    } catch (mutationError) {
      setSaveStatus("");
      setSaveError(mutationError.message);
    }
  }

  const sortedSourceCards = sortFooterCards(data?.footerCards?.nodes || []);

  return (
    <form className={styles.editor} onSubmit={handleSubmit}>
      <div className={styles.editorHeader}>
        <div>
          <p className={styles.eyebrow}>Signed in as {data?.viewer?.name}</p>
          <h1>Footer Editor</h1>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.secondaryButton} href="/">
            View Site
          </Link>
          <button
            className={styles.secondaryButton}
            onClick={() => logout("/")}
            type="button"
          >
            Logout
          </button>
        </div>
      </div>

      <p className={styles.helpText}>
        This edits footer text blocks, card titles, card notes, and the footer
        card ACF URL/order fields. The ACF fields require the custom WordPress
        GraphQL mutation to be active.
      </p>

      <section className={styles.panel}>
        <h2>Footer Text Blocks</h2>
        <div className={styles.itemGrid}>
          {footerTextBlocks.map((item) => (
            <fieldset className={styles.fieldset} key={item.id}>
              <label>
                Title
                <input
                  onChange={(event) =>
                    updateTextBlock(item.id, "title", event.target.value)
                  }
                  type="text"
                  value={item.title}
                />
              </label>
              <label>
                HTML content
                <textarea
                  onChange={(event) =>
                    updateTextBlock(item.id, "content", event.target.value)
                  }
                  rows={9}
                  value={item.content}
                />
              </label>
            </fieldset>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <h2>Footer Cards</h2>
        <div className={styles.cardEditorGrid}>
          {footerCards.map((item) => {
            const sourceCard = sortedSourceCards.find(
              (card) => card.id === item.id,
            );
            const image = sourceCard?.featuredImage?.node;

            return (
              <fieldset className={styles.fieldset} key={item.id}>
                {image?.sourceUrl && (
                  <img
                    className={styles.cardPreview}
                    src={image.sourceUrl}
                    alt={image.altText || item.title}
                  />
                )}
                <label>
                  Title
                  <input
                    onChange={(event) =>
                      updateCard(item.id, "title", event.target.value)
                    }
                    type="text"
                    value={item.title}
                  />
                </label>
                <label>
                  Note HTML
                  <textarea
                    onChange={(event) =>
                      updateCard(item.id, "content", event.target.value)
                    }
                    rows={5}
                    value={item.content}
                  />
                </label>
                <label>
                  Link URL
                  <input
                    onChange={(event) =>
                      updateCard(item.id, "url", event.target.value)
                    }
                    type="text"
                    value={item.url}
                  />
                </label>
                <label>
                  Order
                  <input
                    min="0"
                    onChange={(event) =>
                      updateCard(item.id, "order", event.target.value)
                    }
                    step="1"
                    type="number"
                    value={item.order}
                  />
                </label>
              </fieldset>
            );
          })}
        </div>
      </section>

      <div className={styles.saveBar}>
        <button className={styles.saveButton} type="submit">
          Save Footer
        </button>
        {saveStatus && <p className={styles.status}>{saveStatus}</p>}
        {saveError && <p className={styles.error}>{saveError}</p>}
      </div>
    </form>
  );
}

export default function FooterAdminPage() {
  const { isAuthenticated, isReady, loginUrl } = useAuth();

  return (
    <>
      <Head>
        <title>Footer Editor - Westminster Presbyterian Church</title>
      </Head>
      <main className={styles.page}>
        {!isReady && (
          <p className={styles.notice}>Checking authentication...</p>
        )}
        {isReady && isAuthenticated === false && (
          <div className={styles.panel}>
            <h1>Footer Editor</h1>
            <p>
              Sign in with a WordPress editor account to edit footer content.
            </p>
            {loginUrl && (
              <a className={styles.saveButton} href={loginUrl}>
                Login with WordPress
              </a>
            )}
          </div>
        )}
        {isReady && isAuthenticated === true && <FooterEditorForm />}
      </main>
    </>
  );
}
