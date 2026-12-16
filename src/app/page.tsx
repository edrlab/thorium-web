"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n";
import { PublicationGrid } from "@/components/Misc/PublicationGrid";
import Image from "next/image";

import { isManifestRouteEnabled } from "./ManifestRouteEnabled";

import "./reset.css";
import "./home.css";

// Every EPUB and Web Publication can be listened to with read aloud
const readOrListen = (url: string) => [
  { label: "Read", url },
  { label: "Listen", url: `${ url }?listen` }
];

const books = [
  {
    title: "Moby Dick",
    author: "Herman Melville",
    cover: "/images/MobyDick.jpg",
    url: "/read/moby-dick",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/moby-dick")
  },
  {
    title: "The House of the Seven Gables",
    author: "Nathaniel Hawthorne",
    cover: "/images/TheHouseOfTheSevenGables.jpg",
    url: "/read/the-house-of-seven-gables",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/the-house-of-seven-gables")
  },
  {
    title: "Les Diaboliques",
    author: "Jules Barbey d'Aurevilly",
    cover: "/images/LesDiaboliques.png",
    url: "/read/les-diaboliques",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/les-diaboliques")
  },
  {
    title: "Le Rouge et le Noir",
    author: "Stendhal",
    cover: "/images/LeRougeEtLeNoir.png",
    url: "/read/le-rouge-et-le-noir",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/le-rouge-et-le-noir")
  },
  {
    title: "The Island of Doctor Moreau",
    author: "H. G. Wells",
    cover: "/images/TheIslandOfDoctorMoreau.jpg",
    url: "/read/the-island-of-doctor-moreau",
    rendition: "Reflowable EPUB, Media Overlays",
    actions: readOrListen("/read/the-island-of-doctor-moreau")
  },
  {
    title: "Bella the Dragon",
    author: "Barbara Nick, Elaine Steckler",
    cover: "/images/Bella.jpg",
    url: "/read/bella-the-dragon",
    rendition: "Fixed-Layout EPUB",
    actions: readOrListen("/read/bella-the-dragon")
  },
  {
    title: "Pepper & Carrot: Fresh Start",
    author: "David Revoy",
    cover: "/images/PepperCarrot.jpg",
    url: "/read/pepper-carrot-fresh-start",
    rendition: "Divina"
  }
];

const epub3samples = [
  {
    title: "ハルコさんの彼氏",
    author: "Riko Kratsuka",
    cover: "/images/Haruko.jpg",
    url: "/read/haruko",
    rendition: "Fixed-Layout EPUB",
    actions: readOrListen("/read/haruko")
  },
  {
    title: "מפליגים בישראל",
    author: "אורי עידן",
    cover: "/images/israelSailing.jpg",
    url: "/read/israel-sailing",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/israel-sailing")
  },
  {
    title: "日本語組版処理の要件（日本語版）",
    author: "W3C® (MIT, ERCIM, Keio)",
    cover: "/images/jlreq.png",
    url: "/read/jlreq",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/jlreq")
  },
  {
    title: "草枕",
    author: "夏目 漱石",
    cover: "/images/Kusamakura.png",
    url: "/read/kusamakura",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/kusamakura")
  },
  {
    title: "السرطان من  للوقاية الصحيح الغذائي  النظام",
    author: "دافيد  خيّاط لبروفيسورا",
    cover: "/images/RegimeAnticancerArabic.jpg",
    url: "/read/regime-anticancer-arabic",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/regime-anticancer-arabic")
  }
];

const onlineBooks = [
  {
    title: "Accessible EPUB3",
    author: "Matt Garrish",
    cover: "/images/accessibleEpub3.jpg",
    url: "/read/manifest/https%3A%2F%2Fpublication-server.readium.org%2Fwebpub%2FaHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9hY2Nlc3NpYmxlX2VwdWJfMy5lcHVi%2Fmanifest.json",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/manifest/https%3A%2F%2Fpublication-server.readium.org%2Fwebpub%2FaHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9hY2Nlc3NpYmxlX2VwdWJfMy5lcHVi%2Fmanifest.json")
  },
  {
    title: "Children Literature",
    author: "Charles Madison Curry, Erle Elsworth Clippinger",
    cover: "/images/ChildrensLiterature.png",
    url: "/read/manifest/https%3A%2F%2Fpublication-server.readium.org%2Fwebpub%2FaHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9jaGlsZHJlbnMtbGl0ZXJhdHVyZS5lcHVi%2Fmanifest.json",
    rendition: "Reflowable EPUB",
    actions: readOrListen("/read/manifest/https%3A%2F%2Fpublication-server.readium.org%2Fwebpub%2FaHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9jaGlsZHJlbnMtbGl0ZXJhdHVyZS5lcHVi%2Fmanifest.json")
  }
];

const webPublications = [
  {
    title: "Readium CSS Implementers’ Documentation",
    author: "Jiminy Panoz",
    cover: "/images/readium-css.jpg",
    url: "/read/readium-css",
    rendition: "Web Publication",
    actions: readOrListen("/read/readium-css")
  }
];

const audiobooks = [
  {
    title: "Flatland",
    author: "Edwin Abbott Abbott",
    cover: "https://www.archive.org/download/LibrivoxCdCoverArt12/Flatland_1109.jpg",
    url: "/read/flatland",
    rendition: "Audiobook"
  }
]

export default function Home() {
  const { t } = useI18n();
  const [isManifestEnabled, setIsManifestEnabled] = useState<boolean>(true);

  useEffect(() => {
    const checkManifestRoute = async () => {
      try {
        const enabled = await isManifestRouteEnabled();
        setIsManifestEnabled(enabled);
      } catch (error) {
        console.error("Error checking manifest route:", error);
        setIsManifestEnabled(false);
      }
    };

    checkManifestRoute();
  }, []);

  return (
    <main id="home">
      <header className="header">
        <h1>{ t("home.title") }</h1>

        { (t("home.description", { returnObjects: true }) as unknown as string[]).map((paragraph, index) => (
          <p key={ index } className="description">{ paragraph }</p>
        )) }
      </header>

      <h2>Our selection</h2>

      <PublicationGrid
        publications={ [...books, ...webPublications, ...audiobooks] }
        renderCover={ (publication) => (
          <Image
            src={ publication.cover }
            alt=""
            loading="lazy"
            width={ 120 }
            height={ 180 }
          />
        ) }
      />

      <h2>EPUB3 Samples</h2>

      <PublicationGrid
        publications={ epub3samples }
        renderCover={ (publication) => (
          <Image
            src={ publication.cover }
            alt=""
            loading="lazy"
            width={ 120 }
            height={ 180 }
          />
        ) }
      />

      { isManifestEnabled && (
        <>
        <div className="dev-books">
          <p>In dev you can also use the <code>/manifest/</code> route to load any publication. For instance:</p>
          
          <PublicationGrid
            publications={ onlineBooks }
            renderCover={ (publication) => (
              <Image
                src={ publication.cover }
                alt=""
                loading="lazy"
                width={ 120 }
                height={ 180 }
              />
            ) }
          />
        </div>
        </>
      ) }
    </main>
  );
}
