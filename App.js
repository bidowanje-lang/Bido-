// Full-screen layout changes for BIDO

const fullscreenStyles = `
html,
body,
#root {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

html,
body {
  overflow: hidden;
  overscroll-behavior: none;
}

body {
  background: #000;
  font-family: system-ui, sans-serif;
}

#root {
  position: fixed;
  inset: 0;
  overflow: hidden;
}

.app {
  position: fixed;
  inset: 0;
  width: 100vw;
  max-width: none;
  min-width: 0;
  margin: 0;
  height: 100vh;
  height: 100dvh;
  min-height: 100dvh;
  padding-top: env(safe-area-inset-top);
}

main {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: 100%;
  max-width: none;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 10px;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
}

main.groups-main {
  padding: 10px;
  display: flex;
  flex-direction: column;
}

.groups-page {
  display: flex;
  flex: 1 0 100%;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 100%;
}
`;
