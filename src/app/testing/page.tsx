import Link from "next/link";

import { EPUB_TEST_MANIFESTS } from "@/config/publications";

import "../reset.css";
import "../home.css";

export default function Testing() {
  return (
    <main id="home">
      <h1>Testing</h1>

      <ul>
        { Object.keys(EPUB_TEST_MANIFESTS).map((identifier) => (
          <li key={ identifier }>
            <Link href={ `/read/${ identifier }` }>{ identifier }</Link>
          </li>
        )) }
      </ul>
    </main>
  );
}
