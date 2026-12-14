// epubtest.org test books
export const EPUB_TEST_MANIFESTS = {
  "Fundamental-Accessibility-Tests-Basic-Functionality-v2.0.0": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0Z1bmRhbWVudGFsLUFjY2Vzc2liaWxpdHktVGVzdHMtQmFzaWMtRnVuY3Rpb25hbGl0eS12Mi4wLjAuZXB1Yg/manifest.json",
  "Fundamental-Accessibility-Tests-Non-Visual-Reading-v2.0.1": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0Z1bmRhbWVudGFsLUFjY2Vzc2liaWxpdHktVGVzdHMtTm9uLVZpc3VhbC1SZWFkaW5nLXYyLjAuMS5lcHVi/manifest.json",
  "Fundamental-Accessibility-Tests-Visual-Adjustments-v2.0.0": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0Z1bmRhbWVudGFsLUFjY2Vzc2liaWxpdHktVGVzdHMtVmlzdWFsLUFkanVzdG1lbnRzLXYyLjAuMC5lcHVi/manifest.json",
  "Advanced-Accessibility-Tests-Media-Overlays-v1.0.0": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0FkdmFuY2VkLUFjY2Vzc2liaWxpdHktVGVzdHMtTWVkaWEtT3ZlcmxheXMtdjEuMC4wLmVwdWI/manifest.json",
  "Accessibility-Tests-Extended-Descriptions-v1.1.1": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0FjY2Vzc2liaWxpdHktVGVzdHMtRXh0ZW5kZWQtRGVzY3JpcHRpb25zLXYxLjEuMS5lcHVi/manifest.json",
  "Fundamental-Accessibility-Tests-Read-Aloud-v2.0.0": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZXB1Yi10ZXN0L0Z1bmRhbWVudGFsLUFjY2Vzc2liaWxpdHktVGVzdHMtUmVhZC1BbG91ZC12Mi4wLjAuZXB1Yg/manifest.json"
} as const;

export const PUBLICATION_MANIFESTS = {
  "moby-dick": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9tb2J5LWRpY2suZXB1Yg/manifest.json",
  "the-house-of-seven-gables": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9uYXRoYW5pZWwtaGF3dGhvcm5lX3RoZS1ob3VzZS1vZi10aGUtc2V2ZW4tZ2FibGVzX2FkdmFuY2VkLmVwdWI/manifest.json",
  "les-diaboliques": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9sZXNfZGlhYm9saXF1ZXMuZXB1Yg/manifest.json",
  "bella-the-dragon": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9CZWxsYU9yaWdpbmFsMy5lcHVi/manifest.json",
  "thorium-reader-user-guide-english": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvdGhvcml1bS1kZXNrdG9wLXVzZXItZ3VpZGUvdGhvcml1bS1yZWFkZXItdXNlci1ndWlkZS1lbmdsaXNoLmVwdWI/manifest.json",
  "thorium-reader-user-guide-french": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvdGhvcml1bS1kZXNrdG9wLXVzZXItZ3VpZGUvZ3VpZGUtdXRpbGlzYXRldXItdGhvcml1bS1yZWFkZXItZnJhbmNhaXMuZXB1Yg/manifest.json",
  "thorium-reader-user-guide-spanish": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvdGhvcml1bS1kZXNrdG9wLXVzZXItZ3VpZGUvZ3VpYS11c3VhcmlvLXRob3JpdW0tcmVhZGVyLWVzcGFub2wuZXB1Yg/manifest.json",
  ...EPUB_TEST_MANIFESTS,
  // Additional experimental web publications
  "readium-css": "https://readium.org/css/docs/manifest.json",
  "moby-dick-webpub": "https://readium.org/webpub-manifest/examples/MobyDick/manifest.json",
  "molly-hopper": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9tb2xseS1ob3BwZXItdjEuMS53ZWJwdWI/manifest.json",
  "pepper-carrot-fresh-start": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9DYXJyb3QtUGVwcGVyLUZyZXNoLXN0YXJ0LmRpdmluYQ/manifest.json",
  // Audiobooks
  "flatland": "https://readium.org/webpub-manifest/examples/Flatland/manifest.json",
  "art-of-letters": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9hcnRfbGV0dGVycy56YWI%2Fmanifest.json",
  "around-the-world": "https://publication-server.readium.org/webpub/Z3M6Ly9yZWFkaXVtLXBsYXlncm91bmQtZmlsZXMvZGVtby9Bcm91bmRUaGVXb3JsZEluRWlnaHR5RGF5cy5tNGI%2Fmanifest.json",
  // RTL + CJK
  "haruko": "https://publication-server.readium.org/webpub/aHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9oYXJ1a28taHRtbC1qcGVnLmVwdWI/manifest.json",
  "israel-sailing": "https://publication-server.readium.org/webpub/aHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9pc3JhZWxzYWlsaW5nLmVwdWI/manifest.json",
  "jlreq": "https://publication-server.readium.org/webpub/aHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9qbHJlcS1pbi1qYXBhbmVzZS5lcHVi/manifest.json",
  "kusamakura": "https://publication-server.readium.org/webpub/aHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9rdXNhbWFrdXJhLWphcGFuZXNlLXZlcnRpY2FsLXdyaXRpbmcuZXB1Yg/manifest.json",
  "regime-anticancer-arabic": "https://publication-server.readium.org/webpub/aHR0cHM6Ly9naXRodWIuY29tL0lEUEYvZXB1YjMtc2FtcGxlcy9yZWxlYXNlcy9kb3dubG9hZC8yMDIzMDcwNC9yZWdpbWUtYW50aWNhbmNlci1hcmFiaWMuZXB1Yg/manifest.json"
} as const;
