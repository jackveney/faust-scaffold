import { useQuery } from "@apollo/client";
import { addApolloState, getApolloClient } from "@faustwp/core";
import Head from "next/head";
import Link from "next/link";
import { useRef, useState } from "react";
import Footer from "../components/footer";
import Header from "../components/header";
import {
  CHANNEL_URL,
  fetchInitialVideos,
  formatServiceDate,
} from "../lib/youtube-services";
import { HEADER_MENU_QUERY } from "../queries/MenuQueries";
import { SITE_DATA_QUERY } from "../queries/SiteSettingsQuery";
import styles from "../styles/recent-services.module.css";

function ExpandableDescription({ className, description, preview }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasFullDescription = description && description !== preview;

  if (!preview && !description) {
    return null;
  }

  return (
    <div className={className}>
      <p>{isExpanded ? description : preview || description}</p>
      {hasFullDescription && (
        <button
          className={styles.descriptionToggle}
          onClick={() => setIsExpanded((expanded) => !expanded)}
          type="button"
        >
          {isExpanded ? "Show less" : "Show full description"}
        </button>
      )}
    </div>
  );
}

function FeaturedVideoPlayer({ video }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const playerUrl = `${video.embedUrl}?autoplay=1&rel=0&modestbranding=1`;

  if (!isPlaying) {
    return (
      <button
        aria-label={`Play ${video.title}`}
        className={styles.featuredPosterButton}
        onClick={() => setIsPlaying(true)}
        type="button"
      >
        <img
          src={video.maxResolutionThumbnail}
          alt=""
          onError={(event) => {
            event.currentTarget.src = video.thumbnail;
          }}
        />
        <span aria-hidden="true" className={styles.featuredPosterShade} />
        <span className={styles.featuredPosterHeader}>
          <span className={styles.featuredPosterTitle}>{video.title}</span>
        </span>
        <span aria-hidden="true" className={styles.featuredPosterPlayIcon} />
      </button>
    );
  }

  return (
    <iframe
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      src={playerUrl}
      title={video.title}
    />
  );
}

export default function RecentServices({ fetchError, nextPageToken, videos }) {
  const [videoList, setVideoList] = useState(videos);
  const [selectedVideoId, setSelectedVideoId] = useState(videos[0]?.id || "");
  const [loadMoreToken, setLoadMoreToken] = useState(nextPageToken || "");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState("");
  const featuredRef = useRef(null);
  const siteDataQuery = useQuery(SITE_DATA_QUERY) || {};
  const headerMenuDataQuery = useQuery(HEADER_MENU_QUERY) || {};

  const siteData = siteDataQuery?.data?.generalSettings || {};
  const menuItems = headerMenuDataQuery?.data?.primaryMenuItems?.nodes || {
    nodes: [],
  };
  const { title: siteTitle, description: siteDescription } = siteData;
  const latestVideo = videoList[0];
  const featuredVideo =
    videoList.find((video) => video.id === selectedVideoId) || latestVideo;
  const archiveVideos = videoList.filter(
    (video) =>
      video.id !== latestVideo?.id || featuredVideo?.id !== latestVideo?.id,
  );
  const featuredKicker =
    featuredVideo?.id === latestVideo?.id
      ? "Latest Service"
      : "Selected Service";

  function handleSelectVideo(videoId) {
    setSelectedVideoId(videoId);

    window.requestAnimationFrame(() => {
      const featuredTop =
        featuredRef.current?.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        behavior: "smooth",
        top: Math.max(featuredTop - 72, 0),
      });
    });
  }

  async function handleLoadMore() {
    if (!loadMoreToken || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);
    setLoadMoreError("");

    try {
      const response = await fetch(
        `/api/youtube-services?pageToken=${encodeURIComponent(loadMoreToken)}`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load more videos.");
      }

      setVideoList((currentVideos) => {
        const existingIds = new Set(currentVideos.map((video) => video.id));
        const nextVideos = (data.videos || []).filter(
          (video) => !existingIds.has(video.id),
        );

        return [...currentVideos, ...nextVideos];
      });
      setLoadMoreToken(data.nextPageToken || "");
    } catch (error) {
      setLoadMoreError(error.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <>
      <Head>
        <title>{`Recent Services - ${siteTitle || "Westminster Presbyterian Church"}`}</title>
      </Head>

      <Header
        siteTitle={siteTitle}
        siteDescription={siteDescription}
        menuItems={menuItems}
      />

      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Worship Online</p>
            <h1>Recent Services</h1>
            <Link
              className={styles.channelLink}
              href={CHANNEL_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              View all services on YouTube
            </Link>
          </header>

          {fetchError && (
            <p className={styles.notice}>
              We could not reach YouTube just now. Please try again shortly or
              use the channel link above.
            </p>
          )}

          {featuredVideo ? (
            <>
              <section className={styles.featured} aria-label="Latest service">
                <div className={styles.videoFrame} ref={featuredRef}>
                  <FeaturedVideoPlayer
                    key={featuredVideo.id}
                    video={featuredVideo}
                  />
                </div>
                <div className={styles.featuredMeta}>
                  <p className={styles.kicker}>{featuredKicker}</p>
                  <h2>{featuredVideo.title}</h2>
                  <p className={styles.date}>
                    {formatServiceDate(
                      featuredVideo.serviceDate || featuredVideo.published,
                    )}
                  </p>
                  <ExpandableDescription
                    className={styles.description}
                    description={featuredVideo.description}
                    preview={featuredVideo.descriptionPreview}
                  />
                </div>
              </section>

              {archiveVideos.length > 0 && (
                <section
                  className={styles.archive}
                  aria-label="Service archive"
                >
                  <h2>More Recent Services</h2>
                  <div className={styles.videoGrid}>
                    {archiveVideos.map((video) => (
                      <article
                        className={`${styles.videoCard} ${
                          video.id === featuredVideo?.id
                            ? styles.activeVideoCard
                            : ""
                        }`}
                        key={video.id}
                      >
                        <button
                          aria-label={`Feature ${video.title}`}
                          aria-pressed={video.id === featuredVideo?.id}
                          className={styles.thumbnailButton}
                          onClick={() => handleSelectVideo(video.id)}
                          type="button"
                        >
                          <img
                            src={video.maxResolutionThumbnail}
                            alt=""
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.src = video.thumbnail;
                            }}
                          />
                          <span
                            className={styles.playButton}
                            aria-hidden="true"
                          >
                            Play
                          </span>
                        </button>
                        <div className={styles.cardBody}>
                          <h3>
                            <button
                              className={styles.cardTitleButton}
                              onClick={() => handleSelectVideo(video.id)}
                              type="button"
                            >
                              {video.title}
                            </button>
                          </h3>
                          <p>
                            {formatServiceDate(
                              video.serviceDate || video.published,
                            )}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                  {loadMoreError && (
                    <p className={styles.loadMoreError}>{loadMoreError}</p>
                  )}
                  {loadMoreToken && (
                    <div className={styles.loadMore}>
                      <button
                        className={styles.loadMoreButton}
                        disabled={isLoadingMore}
                        onClick={handleLoadMore}
                        type="button"
                      >
                        {isLoadingMore ? "Loading..." : "Show more videos"}
                      </button>
                    </div>
                  )}
                </section>
              )}
            </>
          ) : (
            <section className={styles.empty}>
              <h2>No services found</h2>
              <p>
                Recent services are available on the Westminster YouTube
                channel.
              </p>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export async function getStaticProps() {
  const client = getApolloClient();
  const pageProps = {
    fetchError: false,
    nextPageToken: "",
    videos: [],
  };

  try {
    const [youtubeData] = await Promise.all([
      fetchInitialVideos(),
      client.query({ query: SITE_DATA_QUERY }),
      client.query({ query: HEADER_MENU_QUERY }),
      client.query({ query: Footer.query }),
    ]);

    pageProps.nextPageToken = youtubeData.nextPageToken;
    pageProps.videos = youtubeData.videos;

    return addApolloState(client, {
      props: pageProps,
      revalidate: 1800,
    });
  } catch {
    pageProps.fetchError = true;

    return addApolloState(client, {
      props: pageProps,
      revalidate: 300,
    });
  }
}
