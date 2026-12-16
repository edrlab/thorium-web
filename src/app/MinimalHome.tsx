import Image from "next/image";

import packageJson from "../../package.json";

import "./home.css";

export const MinimalHome = () => {
  return (
    <main className="minimal-home">
      <Image
        src="/icon.svg"
        alt=""
        width={ 96 }
        height={ 96 }
      />
      <h1>Thorium Web</h1>
      <p className="version">{ packageJson.version }</p>
    </main>
  );
};
