import { connection } from "next/server";
import { notFound } from "next/navigation";

import { EPUB_TEST_MANIFESTS } from "@/config/publications";

import { isDemoPagesEnabled } from "../DemoPagesEnabled";

import "../reset.css";
import "../home.css";

const Testing = async () => {
  await connection();

  if (!isDemoPagesEnabled()) notFound();

  return (
    <main id="home">
      <h1>Testing</h1>

      <ul>
        { Object.keys(EPUB_TEST_MANIFESTS).map((identifier) => (
          <li key={ identifier }>
            <a href={ `/read/${ identifier }` }>{ identifier }</a>
          </li>
        )) }
      </ul>
    </main>
  );
};

export default Testing;
