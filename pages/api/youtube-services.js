import {
  fetchVideosFromApi,
  LOAD_MORE_COUNT,
} from "../../lib/youtube-services";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.YOUTUBE_API_KEY) {
    return res.status(501).json({
      error:
        "Set YOUTUBE_API_KEY to load beyond the public YouTube feed limit.",
      nextPageToken: "",
      videos: [],
    });
  }

  try {
    const { nextPageToken, videos } = await fetchVideosFromApi({
      maxResults: LOAD_MORE_COUNT,
      pageToken: String(req.query.pageToken || ""),
    });

    return res.status(200).json({
      nextPageToken,
      videos,
    });
  } catch {
    return res.status(502).json({
      error: "Unable to load more videos from YouTube.",
      nextPageToken: "",
      videos: [],
    });
  }
}
