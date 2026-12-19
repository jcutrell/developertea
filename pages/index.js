import Head from 'next/head'
import Page from '../components/Page'
import EpisodeIndex from './episodes/index.js';
import { isPublished, parsePage } from "../lib/episodes";

const PAGESIZE = 20;

export default EpisodeIndex;

export async function getServerSideProps(context) {
  // Call an external API endpoint to get posts.
  // You can use any data fetching library
  const p = parsePage(context?.query?.p);
  const res = await fetch(
    `https://api.simplecast.com/podcasts/${
      process.env.PODCAST_ID
    }/episodes?limit=${PAGESIZE}&offset=${(p - 1) * PAGESIZE}`,
    {
      headers: {
        authorization: `Bearer ${process.env.SIMPLECAST_API_KEY}`,
      },
    },
  );
  const episodes = await res.json();

  // Filter out drafts and scheduled episodes
  const now = new Date();
  const filteredEpisodes = {
    ...episodes,
    collection: (episodes.collection || []).filter((episode) =>
      isPublished(episode, now)
    )
  };

  return {
    props: {
      episodes: filteredEpisodes,
    },
  };
}
