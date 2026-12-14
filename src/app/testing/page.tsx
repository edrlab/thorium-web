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
            <a href={ `/read/${ identifier }` }>{ identifier }</a>
          </li>
        )) }
      </ul>
    </main>
  );
}
