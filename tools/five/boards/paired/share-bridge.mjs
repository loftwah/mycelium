import { openApp, appsOpen } from "@fungi.computer/agar/apps";
window.openSpinBoard = async (ids, mode) => {
  const { capabilities } = await connected;
  return openApp(capabilities, {
    appId: "app_0goujs0jigu996g774z3l",
    intent: {
      kind: "navigate",
      params: [
        { key: "board", value: ids.join(",") },
        { key: "mode", value: mode },
      ],
    },
  });
};
connected
  .then(({ capabilities }) => {
    if (capabilities.has(appsOpen)) {
      window.spinRouteAvailable = true;
      window.dispatchEvent(new Event("spin-route-ready"));
    }
  })
  .catch(() => {});
