export const CHANNEL_ID = "UC3qNs7yqq9R8j-hbUUCH75g";
export const CHANNEL_URL = `https://www.youtube.com/channel/${CHANNEL_ID}`;
export const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
export const INITIAL_VIDEO_COUNT = 13;
export const LOAD_MORE_COUNT = 12;

const UPLOADS_PLAYLIST_ID = `UU${CHANNEL_ID.slice(2)}`;
const SERVICE_DATE_PATTERN =
  /(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}/;

function decodeHtml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function getTagValue(entry, tagName) {
  const match = entry.match(
    new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`),
  );
  return decodeHtml(match?.[1] || "");
}

function getAttribute(entry, tagName, attribute) {
  const match = entry.match(
    new RegExp(`<${tagName}[^>]*${attribute}="([^"]+)"[^>]*>`),
  );
  return decodeHtml(match?.[1] || "");
}

export function getDescriptionPreview(description = "") {
  return description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");
}

export function getServiceDate(title = "") {
  return title.match(SERVICE_DATE_PATTERN)?.[0] || "";
}

export function getMaxResolutionThumbnail(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
}

export function formatServiceDate(dateValue) {
  if (SERVICE_DATE_PATTERN.test(dateValue)) {
    return dateValue;
  }

  if (!dateValue) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateValue));
}

function createVideo({ description, published, thumbnail, title, videoId }) {
  return {
    id: videoId,
    title,
    description,
    descriptionPreview: getDescriptionPreview(description),
    serviceDate: getServiceDate(title),
    published,
    thumbnail,
    maxResolutionThumbnail: getMaxResolutionThumbnail(videoId),
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
  };
}

export function parseYouTubeFeed(xml = "", maxVideos = INITIAL_VIDEO_COUNT) {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

  return entries.slice(0, maxVideos).map((entry) =>
    createVideo({
      videoId: getTagValue(entry, "yt:videoId"),
      title: getTagValue(entry, "title"),
      description: getTagValue(entry, "media:description"),
      published: getTagValue(entry, "published"),
      thumbnail: getAttribute(entry, "media:thumbnail", "url"),
    }),
  );
}

function normalizePlaylistItem(item) {
  const snippet = item.snippet || {};
  const videoId = snippet.resourceId?.videoId;
  const thumbnail =
    snippet.thumbnails?.maxres?.url ||
    snippet.thumbnails?.standard?.url ||
    snippet.thumbnails?.high?.url ||
    snippet.thumbnails?.medium?.url ||
    snippet.thumbnails?.default?.url ||
    "";

  return createVideo({
    videoId,
    title: snippet.title || "",
    description: snippet.description || "",
    published: snippet.publishedAt || "",
    thumbnail,
  });
}

export async function fetchVideosFromApi({
  maxResults = LOAD_MORE_COUNT,
  pageToken = "",
} = {}) {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return {
      nextPageToken: "",
      videos: [],
    };
  }

  const params = new URLSearchParams({
    key: apiKey,
    maxResults: String(maxResults),
    part: "snippet",
    playlistId: UPLOADS_PLAYLIST_ID,
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`YouTube API returned ${response.status}`);
  }

  const data = await response.json();

  return {
    nextPageToken: data.nextPageToken || "",
    videos: (data.items || [])
      .map(normalizePlaylistItem)
      .filter((video) => video.id && video.title !== "Private video"),
  };
}

export async function fetchVideosFromFeed(maxVideos = INITIAL_VIDEO_COUNT) {
  const response = await fetch(FEED_URL);

  if (!response.ok) {
    throw new Error(`YouTube feed returned ${response.status}`);
  }

  return {
    nextPageToken: "",
    videos: parseYouTubeFeed(await response.text(), maxVideos),
  };
}

export async function fetchInitialVideos() {
  if (process.env.YOUTUBE_API_KEY) {
    return fetchVideosFromApi({ maxResults: INITIAL_VIDEO_COUNT });
  }

  return fetchVideosFromFeed(INITIAL_VIDEO_COUNT);
}
