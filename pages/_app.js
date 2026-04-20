import '../styles/globals.css';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Host Concierge — Airbnb Reply Assistant</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Professional AI-powered reply assistant for Airbnb hosts" />
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23B8502E'%3E%3Cpath d='M12 2L2 9v13h6v-7h8v7h6V9z'/%3E%3C/svg%3E" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
